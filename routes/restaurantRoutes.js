const protect = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();

const {
  getRestaurants,
  getMenu
} = require("../controllers/restaurantController");

router.get("/", protect, getRestaurants);
router.get("/:id/menu", protect, getMenu);

module.exports = router;
