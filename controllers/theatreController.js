const mongoose = require("mongoose");
const Theatre = require("../models/Theatre");
const Screen = require("../models/Screen");

// Default seat layout: 3 rows × 5 seats
const defaultLayout = [
  { row: "A", seats: [1, 2, 3, 4, 5] },
  { row: "B", seats: [1, 2, 3, 4, 5] },
  { row: "C", seats: [1, 2, 3, 4, 5] }
];

// Create theatre with 2 default screens
const addTheatre = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { name, address } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: "Name and address required"
      });
    }

    let theatre;
    let screens = [];

    await session.withTransaction(async () => {
      const createdTheatres = await Theatre.create(
        [{
          name,
          address,
          city: "Visakhapatnam"
        }],
        { session }
      );

      theatre = createdTheatres[0];

      screens = await Screen.insertMany(
        [
          {
            theatreId: theatre._id,
            screenName: "Screen 1",
            seatLayout: defaultLayout
          },
          {
            theatreId: theatre._id,
            screenName: "Screen 2",
            seatLayout: defaultLayout
          }
        ],
        { session }
      );
    });

    return res.status(201).json({
      message: "Theatre and 2 screens created successfully",
      theatre,
      screens
    });

  } catch (error) {
    console.error("Theatre creation error:", error);

    return res.status(500).json({
      message: "Failed to create theatre and default screens"
    });

  } finally {
    await session.endSession();
  }
};


// Repair existing theatres by adding missing default screens
const addDefaultScreens = async (req, res) => {
  try {
    const { theatreId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(theatreId)) {
      return res.status(400).json({
        message: "Invalid theatre ID"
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

    const existingScreens = await Screen.find({
      theatreId,
      status: "active"
    });

    const newScreens = [];

    for (let i = 1; i <= 2; i++) {
      const screenName = `Screen ${i}`;

      const exists = existingScreens.some(
        screen => screen.screenName === screenName
      );

      if (!exists) {
        newScreens.push({
          theatreId,
          screenName,
          seatLayout: defaultLayout
        });
      }
    }

    if (newScreens.length > 0) {
      await Screen.insertMany(newScreens);
    }

    const updatedScreens = await Screen.find({
      theatreId,
      status: "active"
    });

    return res.status(200).json({
      message: "Default screens checked successfully",
      theatre,
      screens: updatedScreens
    });

  } catch (error) {
    console.error("Default screen creation error:", error);

    return res.status(500).json({
      message: "Failed to create default screens"
    });
  }
};


// Get all active theatres
const getTheatres = async (req, res) => {
  try {
    const theatres = await Theatre.find({
      status: "active"
    });

    return res.status(200).json(theatres);

  } catch (error) {
    console.error("Fetch theatres error:", error);

    return res.status(500).json({
      message: "Failed to fetch theatres"
    });
  }
};



module.exports = {
  addTheatre,
  getTheatres,
  addDefaultScreens
};