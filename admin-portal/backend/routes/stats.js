const express = require("express");
const { User, Doctor, Appointment } = require("@sehat-sathi/shared/models");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.get("/", auth, roleCheck("admin"), async (_req, res) => {
  try {
    const [totalPatients, totalDoctors, totalAppointments] = await Promise.all([
      User.countDocuments({ role: "patient" }),
      Doctor.countDocuments({ status: "approved" }),
      Appointment.countDocuments(),
    ]);

    res.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
    });
  } catch (err) {
    console.error("Stats error:", err.message);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

module.exports = router;
