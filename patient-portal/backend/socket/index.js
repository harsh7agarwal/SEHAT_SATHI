const jwt = require("jsonwebtoken");
const {
  User,
  Doctor,
  Appointment,
  ConsultationMessage,
} = require("@sehat-sathi/shared/models");
const { auth: authMiddleware } = require("@sehat-sathi/shared/middleware");

function appointmentRoom(appointmentId) {
  return `appointment:${appointmentId}`;
}

async function authenticateSocket(socket, next) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, authMiddleware.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user || !user.isActive) {
      return next(new Error("Invalid or inactive user"));
    }

    socket.user = user;
    next();
  } catch {
    next(new Error("Invalid or expired token"));
  }
}

async function canAccessAppointment(user, appointmentId) {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) return null;

  if (user.role === "patient" && appointment.patient.equals(user._id)) {
    return appointment;
  }

  if (user.role === "doctor") {
    const doctor = await Doctor.findOne({ user: user._id });
    if (doctor && appointment.doctor.equals(doctor._id)) {
      return appointment;
    }
  }

  return null;
}

function initSocket(io) {
  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    socket.on("join:appointment", async ({ appointmentId }, ack) => {
      try {
        const appointment = await canAccessAppointment(socket.user, appointmentId);
        if (!appointment) {
          return ack?.({ ok: false, message: "Appointment not found or access denied" });
        }

        const room = appointmentRoom(appointmentId);
        await socket.join(room);

        const history = await ConsultationMessage.find({ appointment: appointmentId })
          .populate("sender", "name role")
          .sort({ createdAt: 1 })
          .lean();

        ack?.({ ok: true, messages: history });
      } catch (err) {
        console.error("join:appointment error:", err.message);
        ack?.({ ok: false, message: "Failed to join appointment chat" });
      }
    });

    socket.on("message:send", async ({ appointmentId, content }, ack) => {
      try {
        if (!content?.trim()) {
          return ack?.({ ok: false, message: "Message content is required" });
        }

        const appointment = await canAccessAppointment(socket.user, appointmentId);
        if (!appointment) {
          return ack?.({ ok: false, message: "Appointment not found or access denied" });
        }

        const message = await ConsultationMessage.create({
          appointment: appointmentId,
          sender: socket.user._id,
          content: content.trim(),
        });

        const populated = await ConsultationMessage.findById(message._id)
          .populate("sender", "name role")
          .lean();

        io.to(appointmentRoom(appointmentId)).emit("message:new", populated);
        ack?.({ ok: true, message: populated });
      } catch (err) {
        console.error("message:send error:", err.message);
        ack?.({ ok: false, message: "Failed to send message" });
      }
    });

    socket.on("leave:appointment", ({ appointmentId }) => {
      socket.leave(appointmentRoom(appointmentId));
    });
  });
}

module.exports = { initSocket };
