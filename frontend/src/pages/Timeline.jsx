import { useEffect, useState } from "react";
import { fetchAll } from "../api";
import Button from "../components/Button";
import EntryList from "../components/EntryList";
import { mealEntry, symptomEntry } from "../format";

// Labels for the filter buttons. They match the "kind" of each entry.
const filters = ["All", "Meal", "Symptom"];

export default function Timeline() {
  const [entries, setEntries] = useState(null);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    // Load meals and symptoms at the same time
    Promise.all([fetchAll("/meals/"), fetchAll("/symptoms/")])
      .then(([meals, symptoms]) => {
        const all = [...meals.map(mealEntry), ...symptoms.map(symptomEntry)];
        // Newest first
        all.sort((a, b) => new Date(b.when) - new Date(a.when));
        setEntries(all);
      })
      .catch(() => setError("The timeline couldn't be loaded."));
  }, []);

  // Worked out from entries and filter on every render, so it is never stored
  const shown =
    entries && entries.filter((e) => filter === "All" || e.kind === filter);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl font-semibold">Timeline</h1>
      <div className="flex gap-2">
        {filters.map((name) => (
          <Button
            key={name}
            variant={filter === name ? "solid" : "outline"}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {/* Meal becomes Meals, Symptom becomes Symptoms */}
            {name === "All" ? name : `${name}s`}
          </Button>
        ))}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <EntryList entries={shown} empty="Nothing logged yet." />
      )}
      <p className="text-sm">Order in time is not proof of cause.</p>
    </div>
  );
}
