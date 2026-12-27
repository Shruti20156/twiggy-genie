const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder
} = require("../controllers/orderController");

router.post("/preview", protect, previewOrder);
router.post("/place", protect, placeOrder);
router.get("/:orderId", protect, trackOrder);
router.patch("/:orderId/cancel", protect, cancelOrder);

module.exports = router;