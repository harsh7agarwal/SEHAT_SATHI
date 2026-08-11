const express = require("express");
const { Doctor } = require("@sehat-sathi/shared/models");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.get("/", auth, roleCheck("patient"), async (_req, res) => {
  try {
    const doctors = await Doctor.find({ isAvailable: true, status: "approved" }).populate(
      "user",
      "name email phone"
    );
    res.json(doctors);
  } catch (err) {
    console.error("Doctors list error:", err.message);
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
});

module.exports = router;
