const express = require("express");
const { Doctor } = require("@sehat-sathi/shared/models");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.get("/", auth, roleCheck("admin"), async (_req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    console.error("Doctors list error:", err.message);
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
});

router.get("/pending", auth, roleCheck("admin"), async (_req, res) => {
  try {
    const doctors = await Doctor.find({ status: "pending" })
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    console.error("Pending doctors error:", err.message);
    res.status(500).json({ message: "Failed to fetch pending doctors" });
  }
});

router.patch("/:id/approve", auth, roleCheck("admin"), async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate("user", "name email phone");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.status !== "pending") {
      return res.status(400).json({ message: "Only pending doctors can be approved" });
    }

    doctor.status = "approved";
    doctor.isAvailable = true;
    await doctor.save();

    res.json(doctor);
  } catch (err) {
    console.error("Approve doctor error:", err.message);
    res.status(500).json({ message: "Failed to approve doctor" });
  }
});

router.patch("/:id/reject", auth, roleCheck("admin"), async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate("user", "name email phone");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.status !== "pending") {
      return res.status(400).json({ message: "Only pending doctors can be rejected" });
    }

    doctor.status = "rejected";
    doctor.isAvailable = false;
    await doctor.save();

    res.json(doctor);
  } catch (err) {
    console.error("Reject doctor error:", err.message);
    res.status(500).json({ message: "Failed to reject doctor" });
  }
});

module.exports = router;
