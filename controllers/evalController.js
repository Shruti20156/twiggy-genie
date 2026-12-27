const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createEvalToken = async (req, res) => {
  try {
    const { diet, allergens = [], city, budget = 500 } = req.body || {};
    const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (!allowedDiets.includes(diet)) {
      return res.status(400).json({ success: false, message: "diet must be veg, jain, eggetarian, or nonveg" });
    }
    if (typeof city !== "string" || !city.trim()) {
      return res.status(400).json({ success: false, message: "city is required" });
    }
    if (!Array.isArray(allergens) || allergens.some(a => typeof a !== "string")) {
      return res.status(400).json({ success: false, message: "allergens must be an array of strings" });
    }
    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
      return res.status(400).json({ success: false, message: "budget must be a positive number" });
    }

    const id = crypto.randomUUID();
    const password = crypto.randomBytes(32).toString("hex");
    const user = await User.create({
      name: "Twiggy Evaluation User",
      email: `eval-${id}@twiggy-genie.local`,
      password: await bcrypt.hash(password, 10),
      city: city.trim(),
      address: `${city.trim()} (evaluation delivery address)`,
      diet,
      allergens: allergens.map(a => a.trim().toLowerCase()).filter(Boolean),
      budget: Number(budget)
    });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    return res.status(201).json({ token });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Could not create evaluation token" });
  }
};

module.exports = { createEvalToken };
