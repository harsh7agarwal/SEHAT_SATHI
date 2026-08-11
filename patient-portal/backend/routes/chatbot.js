const express = require("express");
const { randomUUID } = require("crypto");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");
const { chatbotService } = require("@sehat-sathi/shared/services");

const router = express.Router();

router.post("/", auth, roleCheck("patient"), async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const sid = sessionId || randomUUID();
    const result = await chatbotService.getChatResponse(req.user._id, sid, message);
    res.json(result);
  } catch (err) {
    console.error("Chatbot error:", err.message);
    res.status(500).json({ message: "Chatbot unavailable" });
  }
});

module.exports = router;
