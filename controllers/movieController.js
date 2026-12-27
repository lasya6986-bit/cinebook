const Movie = require("../models/Movie");
const {
  getNowPlayingMovies,
  getMovieDetails
} = require("../services/tmdbService");

const addMovie = async (req, res) => {
  try {
    const {
      title, description, genre,
      duration, language, releaseDate, posterUrl
    } = req.body;

    if (!title || !description || !genre ||
        !duration || !language || !releaseDate) {
      return res.status(400).json({
        message: "Required movie details missing"
      });
    }

    const movie = await Movie.create({
      title,
      description,
      genre,
      duration,
      language,
      releaseDate,
      posterUrl
    });

    res.status(201).json(movie);

  } catch (error) {
    res.status(400).json({
      message: "Failed to add movie"
    });
  }
};

const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find({
      status: "active"
    });

    res.json(movies);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch movies"
    });
  }
};

const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findOne({
      _id: req.params.id,
      status: "active"
    });

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found"
      });
    }

    res.json(movie);

  } catch (error) {
    res.status(400).json({
      message: "Invalid movie ID"
    });
  }
};

const updateMovie = async (req, res) => {
  try {
    const allowedFields = [
      "title", "description", "genre",
      "duration", "language", "releaseDate", "posterUrl"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found"
      });
    }

    res.json(movie);

  } catch (error) {
    res.status(400).json({
      message: "Update failed"
    });
  }
};

const deactivateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { status: "inactive" },
      { new: true }
    );

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found"
      });
    }

    res.json({
      message: "Movie deactivated"
    });

  } catch (error) {
    res.status(400).json({
      message: "Operation failed"
    });
  }
};

const importTMDBMovies = async (req, res) => {
  try {
    const movies = await getNowPlayingMovies();

    const imported = [];
    const skipped = [];

    for (const movie of movies) {

      // Check whether movie already exists
      const existingMovie = await Movie.findOne({
        tmdbId: movie.id
      });

      if (existingMovie) {
        skipped.push(movie.title);
        continue;
      }

      // Fetch complete movie details
      const details = await getMovieDetails(movie.id);

      // Convert TMDB genre IDs into genre names
      const genres = details.genres.map(
        (genre) => genre.name
      );

      // Construct poster URL
      const posterUrl = details.poster_path
        ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
        : "";

      // Save movie in MongoDB
      const newMovie = await Movie.create({
        tmdbId: details.id,
        title: details.title,
        description: details.overview || "No description available",
        genre: genres,
        duration: details.runtime || 0,
        language: details.original_language,
        releaseDate: details.release_date || new Date(),
        posterUrl,
        status: "active"
      });

      imported.push(newMovie.title);
    }

    res.status(200).json({
      success: true,
      importedCount: imported.length,
      skippedCount: skipped.length,
      imported,
      skipped
    });

  } catch (error) {
    console.error("TMDB Import Error:", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Failed to import TMDB movies"
    });
  }
};

module.exports = {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,
  deactivateMovie,
  importTMDBMovies
};