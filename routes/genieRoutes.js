const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { sendMessage } = require("../controllers/genieController");

router.post("/chat", protect, sendMessage);

module.exports = router;
