
const Order = require("../models/Order");

const simulateOrderStatus = async (order) => {
  const transitions = {
    PLACED: { next: "ACCEPTED", seconds: 30 },
    ACCEPTED: { next: "PREPARING", seconds: 30 },
    PREPARING: { next: "OUT_FOR_DELIVERY", seconds: 30 },
    OUT_FOR_DELIVERY: { next: "DELIVERED", seconds: 30 }
  };

  if (!order || !transitions[order.status]) {
    return order;
  }

  const transition = transitions[order.status];
  const lastUpdated = order.status_updated_at || order.createdAt;
  const elapsed = (Date.now() - new Date(lastUpdated).getTime()) / 1000;

  if (elapsed >= transition.seconds) {
    order.status = transition.next;
    order.status_updated_at = new Date();
    await order.save();
  }

  return order;
};

module.exports = simulateOrderStatus;
