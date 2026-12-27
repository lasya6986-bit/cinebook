const axios = require("axios");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
    accept: "application/json"
  }
});

const getNowPlayingMovies = async () => {
  const response = await tmdb.get("/movie/now_playing", {
    params: {
      language: "en-US",
      region: "IN",
      page: 1
    }
  });

  return response.data.results;
};

const getMovieDetails = async (movieId) => {
  const response = await tmdb.get(`/movie/${movieId}`, {
    params: {
      language: "en-US"
    }
  });

  return response.data;
};

module.exports = {
  getNowPlayingMovies,
  getMovieDetails
};