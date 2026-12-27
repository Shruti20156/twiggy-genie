const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addToCart,
  viewCart,
  updateCart,
  removeFromCart,
  clearCart
} = require("../controllers/cartController");

router.post("/add", protect, addToCart);
router.get("/", protect, viewCart);
router.put("/update", protect, updateCart);
router.delete("/remove", protect, removeFromCart);
router.delete("/clear", protect, clearCart);

module.exports = router;