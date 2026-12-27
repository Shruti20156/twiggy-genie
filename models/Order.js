
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  restaurant_id: {
    type: String,
    required: true
  },
  items: [
    {
      dish_id: String,
      name: String,
      price: Number,
      quantity: Number
    }
  ],
  total_amount: {
    type: Number,
    required: true
  },
  delivery_address: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: [
      "PLACED",
      "ACCEPTED",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
      "PENDING_CONFIRMATION"
    ],
    default: "PLACED"
  },
  status_updated_at: {
    type: Date,
    default: Date.now
  },
  confirmation_id: {
    type: String,
    unique: true,
    sparse: true
  },
  confirmation_expires_at: Date
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
