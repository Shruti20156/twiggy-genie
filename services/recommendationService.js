
const Dish = require("../models/Dish");

const getRecommendations = async (user, restaurants) => {
  const recommendations = [];

  for (const restaurant of restaurants) {
    const dishes = await Dish.find({
      restaurant_id: restaurant.id,
      price: { $lte: user.budget }
    });

    const suitableDishes = dishes.filter(dish => {
      // Diet filtering
      if (user.diet === "veg" && dish.veg_type !== "veg") {
        return false;
      }

      if (user.diet === "jain" && !dish.jain_friendly) {
        return false;
      }

      if (
        user.diet === "eggetarian" &&
        !["veg", "egg"].includes(dish.veg_type)
      ) {
        return false;
      }

      if (
        user.diet === "nonveg" &&
        !["veg", "egg", "nonveg"].includes(dish.veg_type)
      ) {
        return false;
      }

      // Allergen filtering
      const dishAllergens = (dish.allergens || [])
        .map(a => a.toLowerCase());

      const hasAllergen = (user.allergens || []).some(
        allergen => dishAllergens.includes(allergen.toLowerCase())
      );

      return !hasAllergen;
    });
    suitableDishes.sort((a, b) => b.rating - a.rating);
    if (suitableDishes.length > 0) {
      recommendations.push({
        restaurant,
        suitableDishes
      });
    }
  }

  return recommendations;
};

module.exports = getRecommendations;
