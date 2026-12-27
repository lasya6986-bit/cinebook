const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  cancelBooking
} = require("../controllers/bookingController");

const {
  authMiddleware,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.use(authMiddleware);
router.use(authorizeRoles("customer"));

router.post("/", createBooking);
router.get("/my", getMyBookings);
router.patch("/:id/cancel", cancelBooking);

module.exports = router;