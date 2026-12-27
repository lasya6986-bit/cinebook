import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";
import { apiRequest } from "../services/api";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/movies"),
      apiRequest("/shows")
    ])
      .then(([movieData, showData]) => {
        const movieList = Array.isArray(movieData)
          ? movieData
          : movieData.movies || [];

        const showList = Array.isArray(showData)
          ? showData
          : showData.shows || [];

        setMovies(movieList);
        setShows(showList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const hasScheduledShow = (movieId) => {
    return shows.some((show) => {
      const showMovieId = show.movieId?._id || show.movieId;

      return (
        showMovieId === movieId &&
        show.status === "scheduled"
      );
    });
  };

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">YOUR MOVIE NIGHT STARTS HERE</p>
        <h1>Big stories.<br /><span>One great seat.</span></h1>
        <p>Discover movies and book your seats in Visakhapatnam.</p>
        <a className="primary-button" href="#movies">
          Explore movies
        </a>
      </section>

      <section id="movies" className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE</p>
            <h2>Movies</h2>
          </div>
          <span className="muted">{movies.length} titles</span>
        </div>

        {loading && <p className="notice">Loading movies…</p>}

        {error && (
          <p className="error">
            {error}. Check that the CineBook backend is running.
          </p>
        )}

        {!loading && !error && movies.length === 0 && (
          <p className="notice">
            No active movies are available right now.
          </p>
        )}

        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard
              key={movie._id}
              movie={movie}
              hasShows={hasScheduledShow(movie._id)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}