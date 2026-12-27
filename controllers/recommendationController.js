const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const getRecommendations = require("../services/recommendationService");

const getPersonalizedRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const restaurants = await Restaurant.find({
      city: user.city,
      is_open: true
    });

    const recommendations = await getRecommendations(user, restaurants);

    res.json({
      success: true,
      count: recommendations.length,
      recommendations
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getPersonalizedRecommendations };