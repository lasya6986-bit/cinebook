const express = require("express");
const router = express.Router();

const {
  addScreen,
  getScreensByTheatre
} = require("../controllers/screenController");

const {
  authMiddleware,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.get("/theatre/:theatreId", getScreensByTheatre);

router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  addScreen
);

module.exports = router;