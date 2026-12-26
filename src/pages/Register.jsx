import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorAlert } from "../components/Feedback.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 460 }}>
      <h2 className="mb-4">Create your account</h2>
      <ErrorAlert message={error} />
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="name">
            Full name
          </label>
          <input id="name" name="name" className="form-control" required value={form.name} onChange={onChange} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" className="form-control" required value={form.email} onChange={onChange} />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">
            Password (min 6 characters)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="form-control"
            required
            value={form.password}
            onChange={onChange}
          />
        </div>
        <button className="btn btn-gate w-100" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="text-secondary mt-3">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
