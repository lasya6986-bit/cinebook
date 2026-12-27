const mongoose = require("mongoose");

const showSeatSchema = new mongoose.Schema({

  showId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Show",
    required: true
  },

  seatNumber: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ["AVAILABLE", "BOOKED"],
    default: "AVAILABLE"
  }

}, { timestamps: true });

showSeatSchema.index(
  { showId: 1, seatNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("ShowSeat", showSeatSchema);