import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  async function submit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form)
      });

      if (!data.token) {
        throw new Error(
          "Login succeeded but the server did not return a token."
        );
      }

      // Store authentication details
      localStorage.setItem("cinebookToken", data.token);
      localStorage.setItem(
        "cinebookUser",
        JSON.stringify(data.user || null)
      );

      // Redirect based on user role
      if (data.user?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }

      window.location.reload();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">WELCOME BACK</p>

        <h1>Login to CineBook</h1>

        <label>
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={update}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button
          className="primary-button full-width"
          disabled={loading}
        >
          {loading ? "Signing in…" : "Login"}
        </button>

        <p className="form-foot">
          New to CineBook? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}