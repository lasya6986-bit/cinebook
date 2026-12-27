import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">JOIN CINEBOOK</p>
        <h1>Create account</h1>
        <label>Name<input name="name" value={form.name} onChange={update} required /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={update} required /></label>
        <label>Password<input name="password" type="password" minLength="8" value={form.password} onChange={update} required /></label>
        <p className="muted small">Use at least 8 characters for your password.</p>
        {error && <p className="error">{error}</p>}
        <button className="primary-button full-width" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
        <p className="form-foot">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
