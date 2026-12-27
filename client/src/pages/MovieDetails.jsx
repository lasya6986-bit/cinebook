import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiRequest(`/movies/${id}`), apiRequest("/shows")])
      .then(([movieData, showData]) => {
        setMovie(movieData.movie || movieData);
        const list = Array.isArray(showData) ? showData : showData.shows || [];
        setShows(list.filter((show) => {
          const movieId = show.movieId?._id || show.movieId;
          return movieId === id && show.status === "scheduled";
        }));
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!movie) return <main className="page"><p className="notice">Loading movie…</p></main>;

  return (
    <main className="page">
      <section className="detail-layout">
        {movie.posterUrl ? <img className="detail-poster" src={movie.posterUrl} alt={`${movie.title} poster`} /> : <div className="detail-poster poster-placeholder">CINEBOOK</div>}
        <div>
          <p className="eyebrow">MOVIE DETAILS</p>
          <h1>{movie.title}</h1>
          <p className="muted">{[movie.language, movie.duration ? `${movie.duration} minutes` : null, movie.genre?.join(", ")].filter(Boolean).join(" • ")}</p>
          <p className="description">{movie.description || "No description available."}</p>
          <h2 className="subheading">Available shows</h2>
          {shows.length === 0 ? <p className="notice">No upcoming shows are listed for this movie.</p> : (
            <div className="show-list">
              {shows.map((show) => {
                const screen = show.screenId;
                const theatre = screen?.theatreId;
                return (
                  <div className="show-row" key={show._id}>
                    <div>
                      <strong>{theatre?.name || "Theatre"}</strong>
                      <p className="muted">{screen?.screenName || "Screen"} · {new Date(show.startTime).toLocaleString()}</p>
                      <p className="price">₹{show.ticketPrice} per seat</p>
                    </div>
                    <Link className="primary-button" to={`/shows/${show._id}/seats`}>Select seats</Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
