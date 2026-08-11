const express = require("express");
const { Appointment } = require("@sehat-sathi/shared/models");
const { auth, roleCheck, approvedDoctor } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.get("/", auth, roleCheck("doctor"), approvedDoctor, async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.doctor._id })
      .populate("patient", "name email phone")
      .sort({ scheduledAt: 1 });
    res.json(appointments);
  } catch (err) {
    console.error("Doctor appointments error:", err.message);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.patch("/:id/accept", auth, roleCheck("doctor"), approvedDoctor, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: req.doctor._id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({ message: "Only pending appointments can be accepted" });
    }

    appointment.status = "confirmed";
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      "patient",
      "name email phone"
    );
    res.json(populated);
  } catch (err) {
    console.error("Accept appointment error:", err.message);
    res.status(500).json({ message: "Failed to accept appointment" });
  }
});

router.patch("/:id/decline", auth, roleCheck("doctor"), approvedDoctor, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: req.doctor._id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (!["pending", "confirmed"].includes(appointment.status)) {
      return res.status(400).json({ message: "Appointment cannot be declined" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    const populated = await Appointment.findById(appointment._id).populate(
      "patient",
      "name email phone"
    );
    res.json(populated);
  } catch (err) {
    console.error("Decline appointment error:", err.message);
    res.status(500).json({ message: "Failed to decline appointment" });
  }
});

module.exports = router;
