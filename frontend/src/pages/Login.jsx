import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorMessage, saveTokens } from "../api";
import TextInput from "../components/TextInput";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    // Stop the browser from reloading the page
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await api.post("/auth/login/", form);
      saveTokens(res.data);
      navigate("/dashboard");
    } catch (err) {
      // What was typed stays in the form
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <div className="auth-page flex items-center justify-center p-6">
      <main className="card w-full max-w-sm">
        <h1 className="mb-6 font-display text-3xl font-semibold">Sign in</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <TextInput
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={saving}
            className="min-h-11 w-full rounded bg-accent p-2 text-white disabled:opacity-50"
          >
            {saving ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-4">
          New here?{" "}
          <Link
            to="/register"
            className="inline-flex min-h-11 min-w-11 items-center underline"
          >
            Create account
          </Link>
        </p>
      </main>
    </div>
  );
}
