
const calculateDistance = require("../services/distanceCalculator");
const Restaurant = require("../models/Restaurant");
const Dish = require("../models/Dish");
const User = require("../models/User");

// Get all restaurants with filters and ETA
const getRestaurants = async (req, res) => {
  try {
    const { city, cuisine, minRating, maxPrice, vegOnly } = req.query;

    // Validate minimum rating
    if (
      minRating !== undefined &&
      (!Number.isFinite(Number(minRating)) ||
        Number(minRating) < 0 ||
        Number(minRating) > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 0 and 5"
      });
    }

    // Validate maximum price
    if (
      maxPrice !== undefined &&
      (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum price must be a positive number"
      });
    }

    const filter = {};

    if (city) filter.city = new RegExp(city, "i");
    if (cuisine) filter.cuisine = new RegExp(cuisine, "i");

    if (minRating !== undefined) {
      filter.rating = { $gte: Number(minRating) };
    }

    // Only open restaurants. maxPrice is checked against actual dish prices below,
    // not the dataset's categorical restaurant price_band.
    filter.is_open = true;

    let restaurants = await Restaurant.find(filter);

    // Vegetarian restaurant filtering
    if (vegOnly === "true") {
      const vegRestaurantIds = await Dish.distinct(
        "restaurant_id",
        { veg_type: "veg" }
      );

      restaurants = restaurants.filter(
        restaurant => vegRestaurantIds.includes(restaurant.id)
      );
    }

    // Get logged-in user's delivery coordinates
    const user = await User.findById(req.userId);

    // Get dishes belonging to filtered restaurants
    const dishes = await Dish.find({
      restaurant_id: { $in: restaurants.map(r => r.id) }
    });

    if (maxPrice !== undefined) {
      restaurants = restaurants.filter(restaurant =>
        dishes.some(dish => dish.restaurant_id === restaurant.id && dish.price <= Number(maxPrice))
      );
    }

    // Calculate ETA for each restaurant
    restaurants = restaurants.map(restaurant => {
      const restaurantDishes = dishes.filter(
        dish => dish.restaurant_id === restaurant.id
      );

      const prepTime = restaurantDishes.length
        ? Math.min(...restaurantDishes.map(dish => dish.prep_minutes))
        : 0;

      let eta = null;

      if (
        user &&
        Number.isFinite(user.lat) &&
        Number.isFinite(user.lng) &&
        Number.isFinite(restaurant.lat) &&
        Number.isFinite(restaurant.lng)
      ) {
        const distance = calculateDistance(
          restaurant.lat,
          restaurant.lng,
          user.lat,
          user.lng
        );

        // Average delivery speed: 20 km/hour
        const travelTime = Math.ceil((distance / 20) * 60);

        eta = prepTime + travelTime;
      }

      return {
        ...restaurant.toObject(),
        eta_minutes: eta
      };
    });
    // Sort restaurants by ETA (fastest first)
restaurants.sort((a, b) => {
  if (a.eta_minutes === null) return 1;
  if (b.eta_minutes === null) return -1;

  return a.eta_minutes - b.eta_minutes;
});

    res.json({
      success: true,
      count: restaurants.length,
      restaurants
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get menu of a restaurant with filters
const getMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { vegType, jainFriendly, maxPrice } = req.query;
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ success: false, message: "User not found" });

    const restaurant = await Restaurant.findOne({ id });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found"
      });
    }

    const filter = { restaurant_id: id };

    if (vegType) {
      filter.veg_type = vegType;
    }

    if (jainFriendly === "true") {
      filter.jain_friendly = true;
    }

    if (maxPrice !== undefined) {
      const price = Number(maxPrice);

      if (!Number.isFinite(price) || price < 1) {
        return res.status(400).json({
          success: false,
          message: "Maximum price must be a positive number"
        });
      }

      filter.price = { $lte: price };
    }

    let dishes = await Dish.find(filter);
    dishes = dishes.filter(dish => {
      if (user.diet === "veg" && dish.veg_type !== "veg") return false;
      if (user.diet === "jain" && !dish.jain_friendly) return false;
      if (user.diet === "eggetarian" && !["veg", "egg"].includes(dish.veg_type)) return false;
      const allergens = (user.allergens || []).map(a => a.trim().toLowerCase());
      const dishAllergens = (dish.allergens || []).map(a => a.trim().toLowerCase());
      return !dishAllergens.some(a => allergens.includes(a));
    });

    res.json({
      success: true,
      restaurant: restaurant.name,
      count: dishes.length,
      dishes
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getRestaurants,
  getMenu
};
