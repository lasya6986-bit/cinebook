import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function AdminDashboard() {
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);

  const [selectedTheatre, setSelectedTheatre] = useState("");

  const [theatreForm, setTheatreForm] = useState({
    name: "",
    address: ""
  });

  const [form, setForm] = useState({
    movieId: "",
    screenId: "",
    startTime: "",
    ticketPrice: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingScreens, setLoadingScreens] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load dashboard data
  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setError("");

      const [movieData, theatreData, showData] =
        await Promise.all([
          apiRequest("/movies"),
          apiRequest("/theatres"),
          apiRequest("/shows")
        ]);

      setMovies(
        Array.isArray(movieData)
          ? movieData
          : movieData.movies || []
      );

      setTheatres(
        Array.isArray(theatreData)
          ? theatreData
          : theatreData.theatres || []
      );

      setShows(
        Array.isArray(showData)
          ? showData
          : showData.shows || []
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Add theatre
  async function createTheatre(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      setSaving(true);

      const data = await apiRequest("/theatres", {
        method: "POST",
        body: JSON.stringify(theatreForm)
      });

      console.log("Theatre creation response:", data);

      setMessage(
        data.message || "Theatre added successfully!"
      );

      setTheatreForm({
        name: "",
        address: ""
      });

      await loadDashboard();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Fetch screens when theatre changes
  async function handleTheatreChange(event) {
    const theatreId = event.target.value;

    setSelectedTheatre(theatreId);
    setScreens([]);
    setError("");
    setMessage("");

    setForm((previous) => ({
      ...previous,
      screenId: ""
    }));

    if (!theatreId) return;

    try {
      setLoadingScreens(true);

      const data = await apiRequest(
        `/screens/theatre/${theatreId}`
      );

      console.log("Screens API response:", data);

      const screenList = Array.isArray(data)
        ? data
        : data.screens || [];

      setScreens(screenList);

      if (screenList.length === 0) {
        setMessage(
          "No screens found for this theatre. Please check screen creation."
        );
      } else {
        setMessage(
          `${screenList.length} screens loaded successfully.`
        );
      }

    } catch (err) {
      console.error("Screen fetching error:", err);
      setError(err.message);
    } finally {
      setLoadingScreens(false);
    }
  }

  // Update show form
  function updateForm(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // Create show
  async function createShow(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.screenId) {
      setError("Please select a screen.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        movieId: form.movieId,
        screenId: form.screenId,
        startTime: new Date(form.startTime).toISOString(),
        ticketPrice: Number(form.ticketPrice)
      };

      const data = await apiRequest("/shows", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setMessage(
        data.message || "Show created successfully!"
      );

      setForm({
        movieId: "",
        screenId: "",
        startTime: "",
        ticketPrice: ""
      });

      setSelectedTheatre("");
      setScreens([]);

      await loadDashboard();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="page">
        <p className="notice">
          Loading admin dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="page">

      {/* DASHBOARD HEADER */}
      <section className="section">
        <p className="eyebrow">CINEBOOK MANAGEMENT</p>

        <h1>Admin Dashboard</h1>

        <p className="muted">
          Manage movies, theatres and show schedules.
        </p>

        <div className="dashboard-stats">

          <div className="stat-card">
            <h2>{movies.length}</h2>
            <p>Movies</p>
          </div>

          <div className="stat-card">
            <h2>{theatres.length}</h2>
            <p>Theatres</p>
          </div>

          <div className="stat-card">
            <h2>{shows.length}</h2>
            <p>Upcoming Shows</p>
          </div>

        </div>
      </section>

      {/* ADD THEATRE */}
      <section className="section">
        <h2>Add a New Theatre</h2>

        <form
          className="auth-card admin-form"
          onSubmit={createTheatre}
        >

          <label>
            Theatre Name

            <input
              type="text"
              value={theatreForm.name}
              onChange={(e) =>
                setTheatreForm({
                  ...theatreForm,
                  name: e.target.value
                })
              }
              placeholder="Enter theatre name"
              required
            />
          </label>

          <label>
            Theatre Address

            <input
              type="text"
              value={theatreForm.address}
              onChange={(e) =>
                setTheatreForm({
                  ...theatreForm,
                  address: e.target.value
                })
              }
              placeholder="Enter full address"
              required
            />
          </label>

          <p className="muted">
            City: Visakhapatnam
          </p>

          <button
            type="submit"
            className="primary-button full-width"
            disabled={saving}
          >
            {saving ? "Adding Theatre..." : "Add Theatre"}
          </button>

        </form>
      </section>

      {/* SCHEDULE SHOW */}
      <section className="section">
        <h2>Schedule a New Show</h2>

        <form
          className="auth-card admin-form"
          onSubmit={createShow}
        >

          <label>
            Select Movie

            <select
              name="movieId"
              value={form.movieId}
              onChange={updateForm}
              required
            >
              <option value="">
                Choose a movie
              </option>

              {movies.map((movie) => (
                <option
                  key={movie._id}
                  value={movie._id}
                >
                  {movie.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select Theatre

            <select
              value={selectedTheatre}
              onChange={handleTheatreChange}
              required
            >
              <option value="">
                Choose a theatre
              </option>

              {theatres.map((theatre) => (
                <option
                  key={theatre._id}
                  value={theatre._id}
                >
                  {theatre.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select Screen

            <select
              name="screenId"
              value={form.screenId}
              onChange={updateForm}
              required
              disabled={
                loadingScreens || screens.length === 0
              }
            >
              <option value="">
                {loadingScreens
                  ? "Loading screens..."
                  : screens.length
                    ? "Choose a screen"
                    : "No screens available"}
              </option>

              {screens.map((screen) => (
                <option
                  key={screen._id}
                  value={screen._id}
                >
                  {screen.screenName}
                </option>
              ))}
            </select>
          </label>

          <label>
            Show Date and Time

            <input
              type="datetime-local"
              name="startTime"
              value={form.startTime}
              onChange={updateForm}
              min={
                new Date(
                  Date.now() -
                  new Date().getTimezoneOffset() * 60000
                ).toISOString().slice(0, 16)
              }
              required
            />
          </label>

          <label>
            Ticket Price (₹)

            <input
              type="number"
              name="ticketPrice"
              value={form.ticketPrice}
              onChange={updateForm}
              min="1"
              step="1"
              placeholder="Enter ticket price"
              required
            />
          </label>

          <button
            type="submit"
            className="primary-button full-width"
            disabled={saving || loadingScreens}
          >
            {saving
              ? "Creating Show..."
              : "Create Show"}
          </button>

        </form>
      </section>

      {/* UPCOMING SHOWS */}
      <section className="section">
        <h2>Upcoming Shows</h2>

        {shows.length === 0 ? (
          <p className="notice">
            No upcoming shows available.
          </p>
        ) : (

          <div className="admin-show-list">

            {shows.map((show) => (
              <article
                className="show-row"
                key={show._id}
              >

                <div>
                  <strong>
                    {show.movieId?.title || "Movie"}
                  </strong>

                  <p className="muted">
                    {show.screenId?.theatreId?.name || "Theatre"}
                    {" · "}
                    {show.screenId?.screenName || "Screen"}
                  </p>

                  <p className="muted">
                    {new Date(
                      show.startTime
                    ).toLocaleString()}
                  </p>

                  <p className="price">
                    ₹{show.ticketPrice} per seat
                  </p>
                </div>

              </article>
            ))}

          </div>
        )}
      </section>

      {/* MESSAGES */}
      {error && (
        <p className="error">{error}</p>
      )}

      {message && (
        <p className="notice">{message}</p>
      )}

    </main>
  );
}