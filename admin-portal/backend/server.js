require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { User, Doctor, Appointment } = require("@sehat-sathi/shared/models");
const { auth, roleCheck } = require("@sehat-sathi/shared/middleware");

const authRoutes = require("./routes/auth");
const doctorsRoutes = require("./routes/doctors");
const statsRoutes = require("./routes/stats");

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/SehatSathi";
  await mongoose.connect(uri);
  console.log("Admin portal: MongoDB connected");
}

app.get("/api/health", (_req, res) => {
  res.json({ portal: "admin", status: "ok", port: PORT });
});

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorsRoutes);
app.use("/api/stats", statsRoutes);

app.get("/api/users", auth, roleCheck("admin"), async (_req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

app.get("/api/appointments", auth, roleCheck("admin"), async (_req, res) => {
  const appointments = await Appointment.find()
    .populate("patient", "name email")
    .populate({ path: "doctor", populate: { path: "user", select: "name email" } });
  res.json(appointments);
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Admin portal backend running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start admin portal:", err);
    process.exit(1);
  });

module.exports = app;
