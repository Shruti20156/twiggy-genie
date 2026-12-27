
const Order = require("../models/Order");

const simulateOrderStatus = async () => {
  try {
    const transitions = {
      PLACED: "ACCEPTED",
      ACCEPTED: "PREPARING",
      PREPARING: "OUT_FOR_DELIVERY",
      OUT_FOR_DELIVERY: "DELIVERED"
    };

    const orders = await Order.find({
      status: {
        $in: Object.keys(transitions)
      }
    });

    for (const order of orders) {
      order.status = transitions[order.status];
      await order.save();

      console.log(
        `Order ${order._id} updated to ${order.status}`
      );
    }

  } catch (error) {
    console.error("Order simulator error:", error.message);
  }
};

module.exports = simulateOrderStatus;
