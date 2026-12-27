const express = require("express");
const router = express.Router();

const {
  addTheatre,
  getTheatres,
  addDefaultScreens
} = require("../controllers/theatreController");

const {
  authMiddleware,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Get all active theatres
router.get("/", getTheatres);

// Add new theatre with 2 default screens
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  addTheatre
);

// Add missing default screens to an existing theatre
router.post(
  "/:theatreId/create-default-screens",
  authMiddleware,
  authorizeRoles("admin"),
  addDefaultScreens
);

module.exports = router;