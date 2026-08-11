const express = require("express");
const { Appointment, HomeRemedyNote } = require("@sehat-sathi/shared/models");
const { auth, roleCheck, approvedDoctor } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.post("/", auth, roleCheck("doctor"), approvedDoctor, async (req, res) => {
  try {
    const { patientId, appointmentId, title, note } = req.body;

    if (!patientId || !note) {
      return res.status(400).json({ message: "patientId and note are required" });
    }

    if (appointmentId) {
      const appointment = await Appointment.findOne({
        _id: appointmentId,
        doctor: req.doctor._id,
        patient: patientId,
      });

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found for this patient and doctor",
        });
      }
    }

    const remedyNote = await HomeRemedyNote.create({
      doctor: req.doctor._id,
      patient: patientId,
      appointment: appointmentId,
      title,
      note,
    });

    const populated = await HomeRemedyNote.findById(remedyNote._id)
      .populate("patient", "name email")
      .populate({ path: "doctor", populate: { path: "user", select: "name email" } });

    res.status(201).json(populated);
  } catch (err) {
    console.error("Home remedy note error:", err.message);
    res.status(500).json({ message: "Failed to attach home remedy note" });
  }
});

module.exports = router;
