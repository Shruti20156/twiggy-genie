const express = require("express");
const router = express.Router();
const { createEvalToken } = require("../controllers/evalController");
router.post("/token", createEvalToken);
module.exports = router;
