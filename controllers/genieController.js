const { chatWithGenie } = require("../services/genieService");

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message."
      });
    }

    const reply = await chatWithGenie(
      message.trim(),
      req.headers.authorization,
      Array.isArray(req.body.history) ? req.body.history : []
    );

    return res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Genie could not process your request."
    });
  }
};

module.exports = { sendMessage };
