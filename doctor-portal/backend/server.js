require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { Doctor } = require("@sehat-sathi/shared/models");
const { auth, roleCheck, approvedDoctor } = require("@sehat-sathi/shared/middleware");

const authRoutes = require("./routes/auth");
const appointmentsRoutes = require("./routes/appointments");
const homeRemediesRoutes = require("./routes/homeRemedies");

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/SehatSathi";
  await mongoose.connect(uri);
  console.log("Doctor portal: MongoDB connected");
}

app.get("/api/health", (_req, res) => {
  res.json({ portal: "doctor", status: "ok", port: PORT });
});

app.use("/api/auth", authRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/home-remedies", homeRemediesRoutes);

app.get("/api/profile", auth, roleCheck("doctor"), approvedDoctor, async (req, res) => {
  try {
    const profile = await Doctor.findById(req.doctor._id).populate("user", "name email phone");
    res.json(profile);
  } catch (err) {
    console.error("Doctor profile error:", err.message);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Doctor portal backend running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start doctor portal:", err);
    process.exit(1);
  });

module.exports = app;
