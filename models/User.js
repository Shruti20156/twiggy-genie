
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  address: {
    type: String,
    default: ""
  },
  lat: {
  type: Number
},
lng: {
  type: Number
},
  diet: {
    type: String,
    enum: ["veg", "jain", "eggetarian", "nonveg"],
    default: "veg"
  },
  allergens: {
    type: [String],
    default: []
  },
  budget: {
    type: Number,
    default: 500,
    min: 1
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
