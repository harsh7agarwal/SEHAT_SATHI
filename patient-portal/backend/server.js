require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");
const doctorsRoutes = require("./routes/doctors");
const appointmentsRoutes = require("./routes/appointments");
const chatbotRoutes = require("./routes/chatbot");
const { initSocket } = require("./socket");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});
const PORT = process.env.PORT || 5003;

app.use(cors());
app.use(express.json());

async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/SehatSathi";
  await mongoose.connect(uri);
  console.log("Patient portal: MongoDB connected");
}

app.get("/api/health", (_req, res) => {
  res.json({ portal: "patient", status: "ok", port: PORT });
});

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorsRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/chatbot", chatbotRoutes);

initSocket(io);

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Patient portal backend running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start patient portal:", err);
    process.exit(1);
  });

module.exports = app;
