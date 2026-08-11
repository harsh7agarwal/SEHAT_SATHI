const mongoose = require("mongoose");

const homeRemedyNoteSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
    title: {
      type: String,
      trim: true,
    },
    note: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const HomeRemedyNote =
  mongoose.models.HomeRemedyNote || mongoose.model("HomeRemedyNote", homeRemedyNoteSchema);

module.exports = HomeRemedyNote;
