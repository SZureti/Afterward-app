import { useEffect, useState } from "react";
import { fetchAll } from "../api";
import Button from "../components/Button";
import EntryList from "../components/EntryList";
import { symptomEntry } from "../format";

export default function Symptoms() {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAll("/symptoms/")
      .then((symptoms) => setEntries(symptoms.map(symptomEntry)))
      .catch(() => setError("Symptoms couldn't be loaded."));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="font-display text-3xl font-semibold">Symptoms</h1>
        <Button to="/symptoms/new">+ Log symptom</Button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <EntryList entries={entries} empty="No symptoms logged yet." />
      )}
    </div>
  );
}
