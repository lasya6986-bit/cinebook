const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },
tmdbId: {
  type: Number,
  unique: true,
  sparse: true
},
  description: {
    type: String,
    required: true
  },

  genre: {
    type: [String],
    required: true
  },

  duration: {
    type: Number,
    required: true
  },

  language: {
    type: String,
    required: true
  },

  releaseDate: {
    type: Date,
    required: true
  },

  posterUrl: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  }

}, { timestamps: true });

module.exports = mongoose.model("Movie", movieSchema);