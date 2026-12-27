const express = require("express");
const router = express.Router();

const {
  addShow,
  getShows,
  getShowSeats
} = require("../controllers/showController");

const {
  authMiddleware,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.get("/", getShows);
router.get("/:showId/seats", getShowSeats);

router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  addShow
);

module.exports = router;