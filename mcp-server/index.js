require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod");

const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Mcp-Session-Id", "Mcp-Protocol-Version"],
  exposedHeaders: ["Mcp-Session-Id"]
}));
app.use(express.json({ limit: "1mb" }));
const API_URL = (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");

function createServer(authorization) {
  const server = new McpServer({ name: "twiggy-genie", version: "1.0.0" });
  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { Authorization: authorization, "Content-Type": "application/json", ...options.headers }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `API error ${response.status}`);
    return data;
  }
  const result = data => ({ content: [{ type: "text", text: JSON.stringify(data) }] });
  const fail = error => ({ content: [{ type: "text", text: error.message }], isError: true });

  server.tool("search_restaurants", "Find open restaurants by city, cuisine, rating, price, and vegetarian availability.", {
    city: z.string().optional(), cuisine: z.string().optional(), minRating: z.number().min(0).max(5).optional(),
    maxPrice: z.number().positive().optional(), vegOnly: z.boolean().optional()
  }, async args => {
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(args)) if (value !== undefined) params.set(key, String(value));
      return result(await apiRequest(`/api/restaurants?${params}`));
    } catch (e) { return fail(e); }
  });

  server.tool("get_menu", "Get a restaurant menu filtered for the authenticated user's diet and allergens.", {
    restaurant_id: z.string().min(1), vegType: z.enum(["veg", "egg", "nonveg"]).optional(),
    jainFriendly: z.boolean().optional(), maxPrice: z.number().positive().optional()
  }, async ({ restaurant_id, ...args }) => {
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(args)) if (value !== undefined) params.set(key, String(value));
      return result(await apiRequest(`/api/restaurants/${encodeURIComponent(restaurant_id)}/menu?${params}`));
    } catch (e) { return fail(e); }
  });

  server.tool("add_to_cart", "Add a dish to the authenticated user's cart after server-side diet and allergen checks.", {
    dish_id: z.string().min(1), quantity: z.number().int().min(1).max(50).default(1)
  }, async args => { try { return result(await apiRequest("/api/cart/add", { method: "POST", body: JSON.stringify(args) })); } catch (e) { return fail(e); } });

  server.tool("view_cart", "View the authenticated user's current cart.", {}, async () => {
    try { return result(await apiRequest("/api/cart")); } catch (e) { return fail(e); }
  });

  server.tool("preview_order", "Create an expiring order preview. Always show it to the user and wait for explicit confirmation before placing.", {}, async () => {
    try { return result(await apiRequest("/api/orders/preview", { method: "POST", body: JSON.stringify({}) })); } catch (e) { return fail(e); }
  });

  server.tool("place_order", "Place an order only after the user explicitly confirms the preview. For totals above ₹2,000, obtain an additional explicit confirmation.", {
    confirmation_id: z.string().min(1), high_value_confirmed: z.boolean().optional().default(false)
  }, async args => {
    try { return result(await apiRequest("/api/orders/place", { method: "POST", body: JSON.stringify(args) })); } catch (e) { return fail(e); }
  });

  server.tool("track_order", "Get status and details for one of the authenticated user's orders.", {
    order_id: z.string().min(1)
  }, async ({ order_id }) => {
    try { return result(await apiRequest(`/api/orders/${encodeURIComponent(order_id)}`)); } catch (e) { return fail(e); }
  });

  server.tool("cancel_order", "Cancel an eligible order belonging to the authenticated user.", {
    order_id: z.string().min(1)
  }, async ({ order_id }) => {
    try { return result(await apiRequest(`/api/orders/${encodeURIComponent(order_id)}/cancel`, { method: "PATCH", body: JSON.stringify({}) })); } catch (e) { return fail(e); }
  });

  return server;
}

// The bearer token is forwarded to the commerce API, which verifies its JWT and scopes every operation to that user.
app.all("/mcp", async (req, res) => {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "A Bearer token is required" });
  }
  try {
    const authCheck = await fetch(`${API_URL}/api/auth/profile`, { headers: { Authorization: authorization } });
    if (!authCheck.ok) return res.status(401).json({ error: "Invalid or expired bearer token" });
  } catch (error) {
    return res.status(502).json({ error: "Could not validate token with the commerce API" });
  }
  const server = createServer(authorization);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => { transport.close(); server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request failed:", error);
    if (!res.headersSent) res.status(500).json({ error: "MCP request failed" });
  }
});

app.get("/health", (_req, res) => res.json({ status: "ok", service: "twiggy-genie-mcp" }));
const PORT = Number(process.env.PORT || process.env.MCP_PORT || 5001);
app.listen(PORT, () => console.log(`Twiggy Genie MCP Streamable HTTP listening on ${PORT}/mcp`));
