const express = require("express");
const router = express.Router();

const {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,
  deactivateMovie,
  importTMDBMovies
} = require("../controllers/movieController");

const {
  authMiddleware,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Public routes
router.get("/", getMovies);
router.get("/:id", getMovieById);

// Admin-only: Import movies from TMDB
router.post(
  "/import-tmdb",
  authMiddleware,
  authorizeRoles("admin"),
  importTMDBMovies
);

// Admin-only: Movie management
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  addMovie
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  updateMovie
);

router.patch(
  "/:id/deactivate",
  authMiddleware,
  authorizeRoles("admin"),
  deactivateMovie
);

module.exports = router;