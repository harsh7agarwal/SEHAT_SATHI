const mongoose = require("mongoose");

const ayushDataSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  benefits: {
    type: [String],
    required: true
  },
  ingredients: {
    type: [String],
    required: true
  },
  preparation: {
    type: String,
    required: true
  },
  usage: {
    type: String,
    required: true
  },
  precautions: {
    type: String,
    required: true
  }
}, {
  timestamps: true 
});

const AyushData = mongoose.model("AyushData", ayushDataSchema);
module.exports = AyushData;



