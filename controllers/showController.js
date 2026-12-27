const Show = require("../models/Show");
const Screen = require("../models/Screen");
const Movie = require("../models/Movie");
const ShowSeat = require("../models/ShowSeat");

const addShow = async (req, res) => {
  try {
    const {
      movieId,
      screenId,
      startTime,
      ticketPrice
    } = req.body;

    if (!movieId || !screenId || !startTime || !ticketPrice) {
      return res.status(400).json({
        message: "All show details are required"
      });
    }

    const movie = await Movie.findOne({
      _id: movieId,
      status: "active"
    });

    const screen = await Screen.findOne({
      _id: screenId,
      status: "active"
    });

    if (!movie || !screen) {
      return res.status(404).json({
        message: "Movie or screen not found"
      });
    }

    const start = new Date(startTime);

    if (Number.isNaN(start.getTime()) ||
        start <= new Date() ||
        !Number.isFinite(Number(ticketPrice)) ||
        Number(ticketPrice) <= 0) {
      return res.status(400).json({
        message: "Invalid show time or ticket price"
      });
    }

    const end = new Date(
      start.getTime() + movie.duration * 60 * 1000
    );

    // Check overlapping shows on the same screen
    const overlappingShow = await Show.findOne({
      screenId,
      status: "scheduled",
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (overlappingShow) {
      return res.status(409).json({
        message: "Screen already has a show at this time"
      });
    }

    const seats = [];

    for (const row of screen.seatLayout) {
      for (const number of row.seats) {
        seats.push({
          seatNumber: `${row.row}${number}`
        });
      }
    }

    if (seats.length === 0) {
      return res.status(400).json({
        message: "Screen has no seats"
      });
    }

    const show = await Show.create({
      movieId,
      screenId,
      startTime: start,
      endTime: end,
      ticketPrice
    });

    try {
      await ShowSeat.insertMany(
        seats.map(seat => ({
          showId: show._id,
          seatNumber: seat.seatNumber
        })),
        { ordered: true }
      );
    } catch (error) {
      await Show.findByIdAndDelete(show._id);
      throw error;
    }

    res.status(201).json({
      message: "Show created successfully",
      show
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to create show"
    });
  }
};

const getShows = async (req, res) => {
  try {
    const filter = {
      status: "scheduled",
      startTime: { $gt: new Date() }
    };

    if (req.query.movieId) {
      filter.movieId = req.query.movieId;
    }

    if (req.query.screenId) {
      filter.screenId = req.query.screenId;
    }

    const shows = await Show.find(filter)
      .populate("movieId")
      .populate({
        path: "screenId",
        populate: { path: "theatreId" }
      });

    res.json(shows);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch shows"
    });
  }
};

const getShowSeats = async (req, res) => {
  try {
    const seats = await ShowSeat.find({
      showId: req.params.showId
    });

    res.json(seats);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch seats"
    });
  }
};

module.exports = {
  addShow,
  getShows,
  getShowSeats
};