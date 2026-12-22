import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import Button from "../components/Button";
import MealFields from "../components/MealFields";
import { toLocalInput } from "../format";

export default function MealNew() {
  // Starting values for the new meal. The time starts at current local time.
  const [form, setForm] = useState({
    name: "",
    eaten_at: toLocalInput(),
    notes: "",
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
      // The picker gives local time, so convert to UTC for the server
      const res = await api.post("/meals/", {
        ...form,
        eaten_at: new Date(form.eaten_at).toISOString(),
      });
      // Foods are added on the meal's own page
      navigate(`/meals/${res.data.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card mx-auto max-w-md space-y-4">
      <h1 className="font-display text-3xl font-semibold">Log a meal</h1>
      <MealFields form={form} onChange={handleChange} />
      {error && <p role="alert">{error}</p>}
      <Button disabled={saving}>
        {saving ? "Saving…" : "Save and add foods"}
      </Button>
    </form>
  );
}
