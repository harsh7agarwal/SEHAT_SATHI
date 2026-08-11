const express = require("express");
const { User, Doctor } = require("@sehat-sathi/shared/models");
const { auth: authMiddleware } = require("@sehat-sathi/shared/middleware");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      licenseNumber,
      experienceYears,
      bio,
      consultationFee,
    } = req.body;

    if (!name || !email || !password || !specialization || !licenseNumber) {
      return res.status(400).json({
        message: "Name, email, password, specialization, and licenseNumber are required",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const existingLicense = await Doctor.findOne({ licenseNumber });
    if (existingLicense) {
      return res.status(409).json({ message: "License number already registered" });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: "doctor",
    });

    const doctor = await Doctor.create({
      user: user._id,
      specialization,
      licenseNumber,
      experienceYears,
      bio,
      consultationFee,
      status: "pending",
      isAvailable: false,
    });

    res.status(201).json({
      message: "Registration submitted. Await admin approval before logging in.",
      doctor: {
        id: doctor._id,
        status: doctor.status,
        specialization: doctor.specialization,
      },
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Doctor register error:", err.message);
    res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.role !== "doctor") {
      return res.status(403).json({ message: "Doctor portal access only" });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const doctor = await Doctor.findOne({ user: user._id });
    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    if (doctor.status === "pending") {
      return res.status(403).json({ message: "Account pending admin approval" });
    }

    if (doctor.status === "rejected") {
      return res.status(403).json({ message: "Account registration was rejected" });
    }

    const token = authMiddleware.signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      doctor: {
        id: doctor._id,
        status: doctor.status,
        specialization: doctor.specialization,
      },
    });
  } catch (err) {
    console.error("Doctor login error:", err.message);
    res.status(500).json({ message: "Login failed" });
  }
});

module.exports = router;
