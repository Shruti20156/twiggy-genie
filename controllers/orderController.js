
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Dish = require("../models/Dish");
const crypto = require("crypto");

// 1. Preview Order
const previewOrder = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const cart = await Cart.findOne({ user: req.userId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty"
      });
    }

    if (!user.address) {
      return res.status(400).json({
        success: false,
        message: "Please add your delivery address"
      });
    }

    // Validate dishes, prices, diet and allergens
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of cart.items) {
      const dish = await Dish.findOne({ id: item.dish_id });

      if (!dish) {
        return res.status(400).json({
          success: false,
          message: `Dish ${item.dish_id} not found`
        });
      }

      if (user.diet === "veg" && dish.veg_type !== "veg") {
        return res.status(400).json({
          success: false,
          message: `${dish.name} is not vegetarian`
        });
      }

      if (user.diet === "jain" && !dish.jain_friendly) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} is not Jain-friendly`
        });
      }

      if (
        user.diet === "eggetarian" &&
        !["veg", "egg"].includes(dish.veg_type)
      ) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} is not allowed for your diet`
        });
      }

      if (user.diet === "nonveg" && !["veg", "egg", "nonveg"].includes(dish.veg_type)) {
        return res.status(400).json({ success: false, message: `${dish.name} has an unsupported food type` });
      }

      const userAllergens = (user.allergens || []).map(a =>
        a.trim().toLowerCase()
      );

      const dishAllergens = (dish.allergens || []).map(a =>
        a.trim().toLowerCase()
      );

      const matched = dishAllergens.filter(a =>
        userAllergens.includes(a)
      );

      if (matched.length > 0) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} contains your allergens`,
          allergens: matched
        });
      }

      // Use current database price, not cart price
      const itemTotal = dish.price * item.quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        dish_id: dish.id,
        name: dish.name,
        price: dish.price,
        quantity: item.quantity
      });
    }

    // Check restaurant
    const restaurant = await Restaurant.findOne({
      id: cart.restaurant_id
    });

    if (!restaurant || !restaurant.is_open) {
      return res.status(400).json({
        success: false,
        message: "Restaurant is closed"
      });
    }

    // Create confirmation
    const confirmationId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const order = await Order.create({
      user: req.userId,
      restaurant_id: cart.restaurant_id,
      items: validatedItems,
      total_amount: totalAmount,
      delivery_address: user.address,
      confirmation_id: confirmationId,
      status: "PENDING_CONFIRMATION",
      confirmation_expires_at: expiresAt
    });

    res.json({
      success: true,
      message: "Order preview created. Please confirm before placing.",
      confirmation_id: confirmationId,
      expires_at: expiresAt,
      requires_extra_confirmation: totalAmount > 2000,
      order: {
        restaurant: restaurant.name,
        items: order.items,
        total_amount: order.total_amount,
        delivery_address: order.delivery_address,
        status: order.status
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 2. Place Order
const placeOrder = async (req, res) => {
  try {
    const { confirmation_id, high_value_confirmed = false } = req.body;

    if (!confirmation_id) {
      return res.status(400).json({
        success: false,
        message: "Confirmation ID is required"
      });
    }

    const order = await Order.findOne({
      user: req.userId,
      confirmation_id,
      status: "PENDING_CONFIRMATION"
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Invalid confirmation ID"
      });
    }

    if (
      !order.confirmation_expires_at ||
      order.confirmation_expires_at < new Date()
    ) {
      order.status = "CANCELLED";
      order.confirmation_id = undefined;
      order.confirmation_expires_at = undefined;
      await order.save();

      return res.status(400).json({
        success: false,
        message: "Confirmation has expired. Preview your order again."
      });
    }

    // Re-check the user's current profile and live dish data at placement time.
    const currentUser = await User.findById(req.userId);
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    let currentTotal = 0;
    for (const item of order.items) {
      const dish = await Dish.findOne({ id: item.dish_id });
      if (!dish) return res.status(409).json({ success: false, message: "A dish in this preview is no longer available. Preview again." });
      if (currentUser.diet === "veg" && dish.veg_type !== "veg") {
        return res.status(400).json({ success: false, message: `${dish.name} no longer matches your diet` });
      }
      if (currentUser.diet === "jain" && !dish.jain_friendly) {
        return res.status(400).json({ success: false, message: `${dish.name} is not Jain-friendly` });
      }
      if (currentUser.diet === "eggetarian" && !["veg", "egg"].includes(dish.veg_type)) {
        return res.status(400).json({ success: false, message: `${dish.name} no longer matches your diet` });
      }
      const blocked = (dish.allergens || []).map(a => a.trim().toLowerCase());
      const userAllergens = (currentUser.allergens || []).map(a => a.trim().toLowerCase());
      const matched = blocked.filter(a => userAllergens.includes(a));
      if (matched.length) return res.status(400).json({ success: false, message: `${dish.name} contains your allergens`, allergens: matched });
      currentTotal += dish.price * item.quantity;
    }
    if (currentTotal !== order.total_amount) {
      order.status = "CANCELLED";
      order.confirmation_id = undefined;
      order.confirmation_expires_at = undefined;
      await order.save();
      return res.status(409).json({ success: false, message: "Menu prices changed. Please preview your order again." });
    }

    if (order.total_amount > 2000 && high_value_confirmed !== true) {
      return res.status(400).json({
        success: false,
        requires_extra_confirmation: true,
        message: "This order exceeds ₹2,000. Ask the user for explicit additional confirmation, then retry with high_value_confirmed=true."
      });
    }

    const restaurant = await Restaurant.findOne({
      id: order.restaurant_id
    });

    if (!restaurant || !restaurant.is_open) {
      return res.status(400).json({
        success: false,
        message: "Restaurant is closed"
      });
    }

    // Update status after successful validation
    order.status = "PLACED";
    order.status_updated_at = new Date();
    order.confirmation_id = undefined;
    order.confirmation_expires_at = undefined;

    await order.save();

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.userId },
      {
        $set: {
          items: [],
          restaurant_id: null,
          total_amount: 0
        }
      }
    );

    res.json({
      success: true,
      message: "Order placed successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 3. Track Order
const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.userId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    // Automatically update order status based on elapsed time
    await require("../services/orderSimulator")(order);

    res.json({
      success: true,
      order: {
        id: order._id,
        restaurant_id: order.restaurant_id,
        items: order.items,
        total_amount: order.total_amount,
        status: order.status,
        delivery_address: order.delivery_address,
        createdAt: order.createdAt
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// 4. Cancel Order
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.userId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (
      ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"].includes(order.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled at this stage"
      });
    }

    order.status = "CANCELLED";
    order.confirmation_id = undefined;
    order.confirmation_expires_at = undefined;

    await order.save();

    res.json({
      success: true,
      message: "Order cancelled successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder
};
