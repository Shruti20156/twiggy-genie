
require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Restaurant = require("./models/Restaurant");
const Dish = require("./models/Dish");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const restaurantPath = path.join(
      __dirname,
      "dataset",
      "twiggy_genie_v1",
      "restaurants.json"
    );

    const dishPath = path.join(
      __dirname,
      "dataset",
      "twiggy_genie_v1",
      "dishes.json"
    );

    const restaurants = JSON.parse(
      fs.readFileSync(restaurantPath, "utf8")
    );

    const dishes = JSON.parse(
      fs.readFileSync(dishPath, "utf8")
    );

    await Restaurant.deleteMany({});
    await Dish.deleteMany({});

    await Restaurant.insertMany(restaurants);
    await Dish.insertMany(dishes);

    console.log(`Imported ${restaurants.length} restaurants`);
    console.log(`Imported ${dishes.length} dishes`);

  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
