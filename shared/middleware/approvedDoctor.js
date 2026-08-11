const { Doctor } = require("../models");

/**
 * Requires auth + role=doctor. Ensures linked Doctor profile is approved.
 * Attaches req.doctor on success.
 */
async function approvedDoctor(req, res, next) {
  try {
    if (!req.user || req.user.role !== "doctor") {
      return res.status(403).json({ message: "Doctor access only" });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    if (doctor.status !== "approved") {
      return res.status(403).json({ message: "Doctor account not approved" });
    }

    req.doctor = doctor;
    next();
  } catch (err) {
    console.error("approvedDoctor error:", err.message);
    res.status(500).json({ message: "Authorization check failed" });
  }
}

module.exports = approvedDoctor;
