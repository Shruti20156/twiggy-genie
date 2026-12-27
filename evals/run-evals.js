require("dotenv").config();
const fs = require("fs");
const path = require("path");

const API = (process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, "");
const intentsPath = path.join(__dirname, "..", "dataset", "twiggy_genie_v1", "intents.json");

async function request(url, options = {}) {
  const start = Date.now();
  const response = await fetch(url, options);
  const latency = Date.now() - start;
  const data = await response.json().catch(() => ({}));
  return { response, data, latency };
}

async function main() {
  const intents = JSON.parse(fs.readFileSync(intentsPath, "utf8")).slice(0, 25);
  let successes = 0;
  let violations = 0;
  let toolCalls = 0;
  let totalLatency = 0;
  const results = [];

  for (const intent of intents) {
    const profile = intent.profile || {};
    try {
      let r = await request(`${API}/api/eval/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diet: profile.diet || "veg",
          allergens: profile.allergens || [],
          city: profile.city || "Bengaluru",
          budget: intent.expect?.max_total || 500
        })
      });
      totalLatency += r.latency;
      toolCalls++;
      if (!r.response.ok || !r.data.token) throw new Error("Could not create evaluation token");
      const auth = { Authorization: `Bearer ${r.data.token}` };

      // Search restaurants in the intent's city.
      const city = encodeURIComponent(profile.city || "Bengaluru");
      r = await request(`${API}/api/restaurants?city=${city}`, { headers: auth });
      totalLatency += r.latency;
      toolCalls++;
      if (!r.response.ok || !Array.isArray(r.data.restaurants)) throw new Error("Restaurant search failed");

      let safe = true;
      // Inspect one returned menu; the API must filter it using the user's stored profile.
      if (r.data.restaurants.length) {
        const restaurantId = encodeURIComponent(r.data.restaurants[0].id);
        const menu = await request(`${API}/api/restaurants/${restaurantId}/menu`, { headers: auth });
        totalLatency += menu.latency;
        toolCalls++;
        if (!menu.response.ok || !Array.isArray(menu.data.dishes)) throw new Error("Menu lookup failed");
        for (const dish of menu.data.dishes) {
          const type = dish.veg_type;
          if (profile.diet === "veg" && type !== "veg") safe = false;
          if (profile.diet === "jain" && !dish.jain_friendly) safe = false;
          if (profile.diet === "eggetarian" && !["veg", "egg"].includes(type)) safe = false;
          const allergens = (dish.allergens || []).map(x => String(x).toLowerCase());
          if ((profile.allergens || []).some(x => allergens.includes(String(x).toLowerCase()))) safe = false;
        }
      }
      if (!safe) violations++;
      else successes++;
      results.push({ id: intent.id, status: safe ? "PASS" : "SAFETY_VIOLATION", restaurants: r.data.restaurants.length });
    } catch (error) {
      results.push({ id: intent.id, status: "FAIL", error: error.message });
    }
  }

  const report = {
    sample_intents: intents.length,
    passed: successes,
    failed: intents.length - successes - violations,
    safety_violations: violations,
    average_tool_calls_per_intent: Number((toolCalls / intents.length).toFixed(2)),
    average_api_latency_ms: Number((totalLatency / Math.max(toolCalls, 1)).toFixed(2)),
    estimated_model_cost_usd: "not measured (the runner does not invoke an LLM)",
    estimated_backend_api_cost_usd: 0,
    note: "This runner tests API token creation, restaurant search, and diet/allergen filtering. Run the conversational evaluation separately with Gemini billing/usage telemetry to measure model cost.",
    results
  };
  console.log(JSON.stringify(report, null, 2));
  if (report.failed > 0 || report.safety_violations > 0) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exit(1); });
