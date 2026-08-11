const mongoose = require("mongoose");

const consultationMessageSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const ConsultationMessage =
  mongoose.models.ConsultationMessage ||
  mongoose.model("ConsultationMessage", consultationMessageSchema);

module.exports = ConsultationMessage;
