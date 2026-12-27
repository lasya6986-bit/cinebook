import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MovieDetails from "./pages/MovieDetails";
import SeatSelection from "./pages/SeatSelection";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import "./index.css";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("cinebookToken");

  return token ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem("cinebookToken");

  const user = JSON.parse(
    localStorage.getItem("cinebookUser") || "null"
  );

  if (!token) return <Navigate to="/login" />;

  if (user?.role !== "admin") {
    return <Navigate to="/" />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/movies/:id" element={<MovieDetails />} />

        <Route
          path="/shows/:showId/seats"
          element={<SeatSelection />}
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <main className="page">
              <h1>Page not found</h1>
            </main>
          }
        />

        <Route path="/admin" element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
      </Routes>

      <footer className="footer">
        © {new Date().getFullYear()} CineBook · Movie booking, made simple.
      </footer>
    </BrowserRouter>
  );
}