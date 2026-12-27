const mongoose = require("mongoose");

const theatreSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  address: {
    type: String,
    required: true
  },

  city: {
    type: String,
    default: "Visakhapatnam"
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  }

}, { timestamps: true });

module.exports = mongoose.model("Theatre", theatreSchema);