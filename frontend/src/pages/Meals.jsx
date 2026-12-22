import { useEffect, useState } from "react";
import { fetchAll } from "../api";
import Button from "../components/Button";
import EntryList from "../components/EntryList";
import { mealEntry } from "../format";

// List of every meal, newest first
export default function Meals() {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState("");

  // Load all meals once when the page opens
  useEffect(() => {
    fetchAll("/meals/")
      .then((meals) => setEntries(meals.map(mealEntry)))
      .catch(() => setError("Meals couldn't be loaded."));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="font-display text-3xl font-semibold">Meals</h1>
        <Button to="/meals/new">+ Log meal</Button>
      </div>
      {/* Show the error if loading failed, otherwise the list */}
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <EntryList entries={entries} empty="No meals logged yet." />
      )}
    </div>
  );
}
