const Screen = require("../models/Screen");
const Theatre = require("../models/Theatre");

const addScreen = async (req, res) => {
  try {
    const { theatreId, screenName, seatLayout } = req.body;

    if (!theatreId || !screenName ||
        !Array.isArray(seatLayout) || seatLayout.length === 0) {
      return res.status(400).json({
        message: "Invalid screen details"
      });
    }

    const theatre = await Theatre.findOne({
      _id: theatreId,
      status: "active"
    });

    if (!theatre) {
      return res.status(404).json({
        message: "Active theatre not found"
      });
    }

    const screen = await Screen.create({
      theatreId,
      screenName,
      seatLayout
    });

    res.status(201).json(screen);

  } catch (error) {
    res.status(400).json({
      message: "Failed to create screen"
    });
  }
};

const getScreensByTheatre = async (req, res) => {
  try {
    const screens = await Screen.find({
      theatreId: req.params.theatreId,
      status: "active"
    });

    res.json(screens);

  } catch (error) {
    res.status(400).json({
      message: "Failed to fetch screens"
    });
  }
};

module.exports = {
  addScreen,
  getScreensByTheatre
};