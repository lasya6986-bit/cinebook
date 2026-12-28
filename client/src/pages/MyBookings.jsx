import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  async function loadBookings() {
    const data = await apiRequest("/bookings/my");
    setBookings(Array.isArray(data) ? data : data.bookings || []);
  }

  useEffect(() => {
    loadBookings().catch((err) => setError(err.message));
  }, []);

  async function cancelBooking(id) {
    setError("");

    try {
      await apiRequest(`/bookings/${id}/cancel`, {
        method: "PATCH"
      });

      await loadBookings();

    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <p className="eyebrow">YOUR CINEBOOK ACTIVITY</p>

      <h1>My bookings</h1>

      {error && <p className="error">{error}</p>}

      {bookings.length === 0 ? (
        <p className="notice">
          No bookings found yet. <Link to="/">Explore movies</Link>
        </p>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const show = booking.showId || {};
            const movie = show.movieId || {};
            const screen = show.screenId || {};
            const theatre = screen.theatreId || {};

            return (
              <article className="booking-card" key={booking._id}>

                <div className="booking-card-top">
                  <div>
                    <p className="eyebrow">BOOKING</p>
                    <h2>{movie.title || "Movie booking"}</h2>
                  </div>

                  <span
                    className={`status ${
                      booking.status === "CONFIRMED"
                        ? "confirmed"
                        : "cancelled"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <p className="muted">
                  {theatre.name || "Theatre"} · {screen.screenName || "Screen"}
                </p>

                {(theatre.address || theatre.city) && (
                  <p className="muted">
                    {[theatre.address, theatre.city]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}

                {show.startTime && (
                  <p>
                    {new Date(show.startTime).toLocaleString()}
                  </p>
                )}

                <p>
                  Seats: <strong>{booking.seats.join(", ")}</strong>
                </p>

                <p>
                  Total: <strong>₹{booking.totalAmount}</strong>
                </p>

                {booking.status === "CONFIRMED" && (
                  <button
                    className="secondary-button"
                    onClick={() => cancelBooking(booking._id)}
                  >
                    Cancel booking
                  </button>
                )}

              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}