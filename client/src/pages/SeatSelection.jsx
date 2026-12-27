import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function SeatSelection() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [seats, setSeats] = useState([]);
  const [show, setShow] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSeats() {
    const [seatData, showData] = await Promise.all([
      apiRequest(`/shows/${showId}/seats`),
      apiRequest("/shows"),
    ]);
    setSeats(Array.isArray(seatData) ? seatData : seatData.seats || []);
    const list = Array.isArray(showData) ? showData : showData.shows || [];
    setShow(list.find((item) => item._id === showId) || null);
  }

  useEffect(() => {
    loadSeats().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [showId]);

  const price = show?.ticketPrice || 0;
  const total = useMemo(() => selected.length * price, [selected, price]);

  function toggleSeat(seat) {
    if (seat.status !== "AVAILABLE") return;
    setSelected((current) => current.includes(seat.seatNumber)
      ? current.filter((item) => item !== seat.seatNumber)
      : [...current, seat.seatNumber]);
  }

  async function bookSeats() {
    if (!localStorage.getItem("cinebookToken")) {
      navigate("/login");
      return;
    }
    if (selected.length === 0) return;
    setError("");
    setMessage("");
    try {
      const result = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({ showId, seats: selected }),
      });
      setMessage(result.message || "Booking confirmed!");
      setSelected([]);
      await loadSeats();
    } catch (err) {
      setError(err.message);
      await loadSeats().catch(() => {});
    }
  }

  if (loading) return <main className="page"><p className="notice">Loading seats…</p></main>;

  return (
    <main className="page narrow-page">
      <p className="eyebrow">CHOOSE YOUR SEATS</p>
      <h1>Select seats</h1>
      {show && <p className="muted">Ticket price: ₹{price} per seat</p>}
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message} <Link to="/my-bookings">View bookings</Link></p>}
      <div className="screen-label">SCREEN</div>
      <div className="seat-grid">
        {seats.map((seat) => (
          <button
            key={seat._id}
            type="button"
            disabled={seat.status !== "AVAILABLE"}
            onClick={() => toggleSeat(seat)}
            className={`seat ${seat.status === "BOOKED" ? "booked" : ""} ${selected.includes(seat.seatNumber) ? "selected" : ""}`}
            title={`${seat.seatNumber}: ${seat.status}`}
          >{seat.seatNumber}</button>
        ))}
      </div>
      <div className="seat-legend">
        <span><i className="legend-dot available" /> Available</span>
        <span><i className="legend-dot selected-dot" /> Selected</span>
        <span><i className="legend-dot booked-dot" /> Booked</span>
      </div>
      <div className="booking-summary">
        <div><span className="muted">Selected</span><strong>{selected.length ? selected.join(", ") : "None"}</strong></div>
        <div><span className="muted">Total</span><strong>₹{total}</strong></div>
        <button className="primary-button" disabled={!selected.length} onClick={bookSeats}>Confirm booking</button>
      </div>
    </main>
  );
}
