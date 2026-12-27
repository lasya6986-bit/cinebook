const mongoose = require("mongoose");

const screenSchema = new mongoose.Schema({

  theatreId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Theatre",
    required: true
  },

  screenName: {
    type: String,
    required: true
  },

  seatLayout: [
    {
      row: {
        type: String,
        required: true
      },
      seats: [{
        type: Number
      }]
    }
  ],

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  }

}, { timestamps: true });

module.exports = mongoose.model("Screen", screenSchema);