const User = require("../models/User");
const Cart = require("../models/Cart");
const Dish = require("../models/Dish");
const Restaurant = require("../models/Restaurant");

const addToCart = async (req, res) => {
  try {
    const dishId =
      typeof req.body.dish_id === "string"
        ? req.body.dish_id.trim()
        : req.body.dish_id;
    const { quantity = 1 } = req.body;

    if (!dishId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid dish_id and quantity are required"
      });
    }

    // Find dish
    const dish = await Dish.findOne({ id: String(dishId) });

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Dish not found"
      });
    }
const user = await User.findById(req.userId);

if (!user) {
  return res.status(404).json({
    success: false,
    message: "User not found"
  });
}

// Check dietary preference
if (user.diet === "veg" && dish.veg_type !== "veg") {
  return res.status(400).json({
    success: false,
    message: "This dish does not match your vegetarian diet"
  });
}

if (user.diet === "jain" && !dish.jain_friendly) {
  return res.status(400).json({
    success: false,
    message: "This dish is not Jain-friendly"
  });
}

if (
  user.diet === "eggetarian" &&
  dish.veg_type === "nonveg"
) {
  return res.status(400).json({
    success: false,
    message: "Non-vegetarian dishes are not allowed"
  });
}
if (
  user.diet === "nonveg" &&
  !["veg", "egg", "nonveg"].includes(dish.veg_type)
) {
  return res.status(400).json({
    success: false,
    message: "Invalid dish type"
  });
}

// Check allergens
const userAllergens = (user.allergens || []).map(a =>
  a.trim().toLowerCase()
);

const dishAllergens = (dish.allergens || []).map(a =>
  a.trim().toLowerCase()
);

const matchedAllergens = dishAllergens.filter(
  allergen => userAllergens.includes(allergen)
);

if (matchedAllergens.length > 0) {
  return res.status(400).json({
    success: false,
    message: "Dish contains your allergens",
    allergens: matchedAllergens
  });
}
    // Find restaurant
    const restaurant = await Restaurant.findOne({
      id: dish.restaurant_id
    });

    if (!restaurant || !restaurant.is_open) {
      return res.status(400).json({
        success: false,
        message: "Restaurant is closed"
      });
    }

    // Find user's cart
    let cart = await Cart.findOne({ user: req.userId });

    // Prevent mixing dishes from different restaurants
    if (cart && cart.restaurant_id &&
        String(cart.restaurant_id) !== String(dish.restaurant_id)) {
      return res.status(400).json({
        success: false,
        message: "Clear your cart before adding dishes from another restaurant"
      });
    }

    if (!cart) {
      cart = new Cart({
        user: req.userId,
        restaurant_id: dish.restaurant_id,
        items: []
      });
    }

    cart.restaurant_id = dish.restaurant_id;

    const existingItem = cart.items.find(
      item => String(item.dish_id) === String(dishId)
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        dish_id: dish.id,
        name: dish.name,
        price: dish.price,
        quantity
      });
    }

    cart.total_amount = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    await cart.save();

    res.json({
      success: true,
      message: "Item added to cart",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const viewCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.json({
        success: true,
        message: "Your cart is empty",
        cart: null
      });
    }

    res.json({
      success: true,
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const updateCart = async (req, res) => {
  try {
    const dishId =
      typeof req.body.dish_id === "string"
        ? req.body.dish_id.trim()
        : req.body.dish_id;
    const { quantity } = req.body;

    if (!dishId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid dish_id and quantity are required"
      });
    }

    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const item = cart.items.find(
      item => String(item.dish_id) === String(dishId)
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    item.quantity = quantity;

    cart.total_amount = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    await cart.save();

    res.json({
      success: true,
      message: "Cart quantity updated",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const removeFromCart = async (req, res) => {
  try {
    const dishId =
      typeof req.body.dish_id === "string"
        ? req.body.dish_id.trim()
        : req.body.dish_id;

    if (!dishId) {
      return res.status(400).json({
        success: false,
        message: "Dish ID is required"
      });
    }

    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      item => String(item.dish_id) !== String(dishId)
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart"
      });
    }

    cart.total_amount = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    if (cart.items.length === 0) {
      cart.restaurant_id = null;
    }

    await cart.save();

    res.json({
      success: true,
      message: "Item removed from cart",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    cart.items = [];
    cart.restaurant_id = null;
    cart.total_amount = 0;

    await cart.save();

    res.json({
      success: true,
      message: "Cart cleared successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  addToCart,
  viewCart,
  updateCart,
  removeFromCart,
  clearCart
};


