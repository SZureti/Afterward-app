import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import Button from "../components/Button";
import SymptomFields from "../components/SymptomFields";
import { formatTime, symptomName, toLocalInput } from "../format";

// Starting values for a new symptom. Inputs hold text, so severity is a string
const empty = {
  symptom_type: "",
  custom_type: "",
  severity: "",
  started_at: "",
  duration_minutes: "",
  notes: "",
};

// One page creates a new symptom or edits a saved one.
// /symptoms/new has no id. /symptoms/<id> does, so it edits that symptom.
export default function SymptomForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Editing waits for the server (null). A new form can start right away
  const [form, setForm] = useState(
    id ? null : { ...empty, started_at: toLocalInput() },
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Name of the symptom as saved, used in the delete prompt
  const [savedLabel, setSavedLabel] = useState("");

  // Editing: load the saved symptom and fill out/edit the form
  useEffect(() => {
    if (!id) return;
    api
      .get(`/symptoms/${id}/`)
      .then(({ data }) => {
        setSavedLabel(
          `${symptomName(data)} from ${formatTime(data.started_at)}`,
        );
        setForm({
          symptom_type: data.symptom_type,
          custom_type: data.custom_type,
          // Radio buttons compare strings, so convert the number
          severity: String(data.severity),
          started_at: toLocalInput(data.started_at),
          // An empty input shows "" instead of null
          duration_minutes: data.duration_minutes ?? "",
          notes: data.notes,
        });
      })
      .catch(() => setError("That symptom couldn't be found."));
  }, [id]);
  // One handler for every field. The input's name is the form key
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const body = {
      ...form,
      // The picker gives local time. Convert to UTC for the server
      started_at: new Date(form.started_at).toISOString(),
      // The server expects null, not an empty string
      duration_minutes: form.duration_minutes || null,
    };
    try {
      if (id) await api.patch(`/symptoms/${id}/`, body);
      else await api.post("/symptoms/", body);
      navigate("/symptoms");
      // Keep the form as typed so nothing is lost
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${savedLabel}" and its notes?`)) return;
    try {
      await api.delete(`/symptoms/${id}/`);
      navigate("/symptoms");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (!form) {
    return error ? (
      <p role="alert">
        {error} <Link to="/symptoms">Back to symptoms</Link>
      </p>
    ) : (
      <p>Loading…</p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card mx-auto max-w-md space-y-4">
      <h1 className="font-display text-3xl font-semibold">
        {id ? "Edit symptom" : "Log a symptom"}
      </h1>
      <SymptomFields form={form} onChange={handleChange} />
      {error && <p role="alert">{error}</p>}
      <div className="flex gap-3">
        <Button disabled={saving}>{saving ? "Saving…" : "Save symptom"}</Button>
        {id && (
          <Button type="button" variant="outline" onClick={handleDelete}>
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
