import { Link } from "react-router-dom";

export default function MovieCard({ movie, hasShows }) {
  return (
    <article className="movie-card">
      <Link to={`/movies/${movie._id}`} className="poster-link">
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="movie-poster"
          />
        ) : (
          <div className="poster-placeholder">CINEBOOK</div>
        )}
      </Link>

      <div className="movie-card-info">
        <h3>{movie.title}</h3>

        <p>
          {[movie.language, movie.duration ? `${movie.duration} min` : null]
            .filter(Boolean)
            .join(" • ")}
        </p>

        {hasShows ? (
          <Link className="primary-button" to={`/movies/${movie._id}`}>
            Book Tickets
          </Link>
        ) : (
          <span className="muted">Coming Soon · No shows available</span>
        )}

        <Link className="text-link" to={`/movies/${movie._id}`}>
          View details →
        </Link>
      </div>
    </article>
  );
}