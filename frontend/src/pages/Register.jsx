import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorMessage, saveTokens } from "../api";
import TextInput from "../components/TextInput";

export default function Register() {
  const [form, setForm] = useState({
    first_name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      // Registering also returns tokens, so there's no second login
      const res = await api.post("/auth/register/", form);
      saveTokens(res.data);
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <div className="auth-page flex items-center justify-center p-6">
      <main className="card w-full max-w-sm">
        <h1 className="mb-6 font-display text-3xl font-semibold">
          Create account
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            label="First name"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
          />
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
            {saving ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="mt-4">
          Have an account?{" "}
          <Link
            to="/login"
            className="inline-flex min-h-11 min-w-11 items-center underline"
          >
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
