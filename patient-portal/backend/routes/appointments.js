const express = require("express");
const {
  Appointment,
  Doctor,
  ConsultationMessage,
} = require("@sehat-sathi/shared/models");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.get("/", auth, roleCheck("patient"), async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({ path: "doctor", populate: { path: "user", select: "name email phone" } })
      .sort({ scheduledAt: -1 });
    res.json(appointments);
  } catch (err) {
    console.error("Appointments list error:", err.message);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.get("/:id", auth, roleCheck("patient"), async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
    }).populate({ path: "doctor", populate: { path: "user", select: "name email phone" } });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (err) {
    console.error("Appointment fetch error:", err.message);
    res.status(500).json({ message: "Failed to fetch appointment" });
  }
});

router.post("/", auth, roleCheck("patient"), async (req, res) => {
  try {
    const { doctorId, scheduledAt, reason, durationMinutes } = req.body;

    if (!doctorId || !scheduledAt) {
      return res.status(400).json({ message: "doctorId and scheduledAt are required" });
    }

    const scheduledDate = new Date(scheduledAt);
    if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
      return res.status(400).json({ message: "scheduledAt must be a valid future date" });
    }

    const doctor = await Doctor.findOne({ _id: doctorId, isAvailable: true, status: "approved" });
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found or unavailable" });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctor._id,
      scheduledAt: scheduledDate,
      reason,
      durationMinutes,
      status: "pending",
    });

    const populated = await Appointment.findById(appointment._id).populate({
      path: "doctor",
      populate: { path: "user", select: "name email phone" },
    });

    res.status(201).json(populated);
  } catch (err) {
    console.error("Book appointment error:", err.message);
    res.status(500).json({ message: "Failed to book appointment" });
  }
});

router.get("/:id/messages", auth, roleCheck("patient"), async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const messages = await ConsultationMessage.find({ appointment: appointment._id })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Consultation messages error:", err.message);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

module.exports = router;
