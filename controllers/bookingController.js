const mongoose = require("mongoose");
const Show = require("../models/Show");
const ShowSeat = require("../models/ShowSeat");
const Booking = require("../models/Booking");

const createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { showId, seats } = req.body;

    if (
      !mongoose.isValidObjectId(showId) ||
      !Array.isArray(seats) ||
      seats.length === 0 ||
      seats.length > 10 ||
      seats.some(seat => typeof seat !== "string" || !seat.trim()) ||
      new Set(seats).size !== seats.length
    ) {
      return res.status(400).json({
        message: "Invalid booking details"
      });
    }

    await session.withTransaction(async () => {
      const show = await Show.findOne({
        _id: showId,
        status: "scheduled",
        startTime: { $gt: new Date() }
      }).session(session);

      if (!show) {
        throw new Error("SHOW_NOT_AVAILABLE");
      }

      // Reserve every requested seat conditionally
      const result = await ShowSeat.updateMany(
        {
          showId,
          seatNumber: { $in: seats },
          status: "AVAILABLE"
        },
        {
          $set: { status: "BOOKED" }
        },
        { session }
      );

      if (result.modifiedCount !== seats.length) {
        throw new Error("SEATS_NOT_AVAILABLE");
      }

      // Calculate total on the backend
      const totalAmount = seats.length * show.ticketPrice;

      // Create booking in the same transaction
      const [booking] = await Booking.create(
        [{
          userId: req.userId,
          showId,
          seats,
          totalAmount,
          status: "CONFIRMED"
        }],
        { session }
      );

      req.createdBooking = booking;
    });

    res.status(201).json({
      message: "Booking confirmed",
      booking: req.createdBooking
    });

  } catch (error) {
    if (error.message === "SHOW_NOT_AVAILABLE") {
      return res.status(404).json({
        message: "Show is not available"
      });
    }

    if (error.message === "SEATS_NOT_AVAILABLE") {
      return res.status(409).json({
        message: "One or more seats are unavailable"
      });
    }

    console.error("Create booking error:", error);

    res.status(500).json({
      message: "Booking failed"
    });

  } finally {
    await session.endSession();
  }
};


const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.userId
    }).populate({
      path: "showId",
      populate: [
        {
          path: "movieId"
        },
        {
          path: "screenId",
          populate: {
            path: "theatreId"
          }
        }
      ]
    });

    res.json(bookings);

  } catch (error) {
    console.error("Get bookings error:", error);

    res.status(500).json({
      message: "Failed to fetch bookings"
    });
  }
};


const cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        userId: req.userId,
        status: "CONFIRMED"
      }).session(session);

      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const show = await Show.findById(
        booking.showId
      ).session(session);

      if (!show || show.startTime <= new Date()) {
        throw new Error("CANCELLATION_CLOSED");
      }

      const updateResult = await ShowSeat.updateMany(
        {
          showId: booking.showId,
          seatNumber: { $in: booking.seats },
          status: "BOOKED"
        },
        {
          $set: { status: "AVAILABLE" }
        },
        { session }
      );

      if (updateResult.modifiedCount !== booking.seats.length) {
        throw new Error("SEAT_STATE_ERROR");
      } 

      booking.status = "CANCELLED";
      await booking.save({ session });
    });

    res.json({
      message: "Booking cancelled successfully"
    });

  } catch (error) {
    if (error.message === "BOOKING_NOT_FOUND") {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    if (error.message === "CANCELLATION_CLOSED") {
      return res.status(400).json({
        message: "Cancellation is not available"
      });
    }

    console.error("Cancel booking error:", error);

    res.status(409).json({
      message: "Cancellation failed"
    });

  } finally {
    await session.endSession();
  }
};


module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking
};