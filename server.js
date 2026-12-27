
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const evalRoutes = require("./routes/evalRoutes");

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const protect = require("./middleware/authMiddleware");
const userRoutes = require("./routes/userRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const simulateOrderStatus = require("./services/orderSimulator");
const recommendationRoutes = require("./routes/recommendationRoutes");
const genieRoutes = require("./routes/genieRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/recommendations", recommendationRoutes);
app.use("/api/genie", genieRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/users", userRoutes);

app.get("/api/auth/profile", protect, (req, res) => {
  res.json({
    success: true,
    message: "Authentication successful",
    userId: req.userId
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/eval", evalRoutes);

app.get("/", (req, res) => {
  res.send("Twiggy Genie API is running!");
});
const restaurantRoutes = require("./routes/restaurantRoutes");

app.use("/api/restaurants", restaurantRoutes);
const PORT = process.env.PORT || 5000;


const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    // Run order simulator every 30 seconds
    setInterval(simulateOrderStatus, 30000);
  });
};

startServer();

