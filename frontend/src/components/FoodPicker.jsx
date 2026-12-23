import { useState } from "react";
import api, { errorMessage } from "../api";
import Button from "./Button";
import ItemForm from "./ItemForm";

// Find a food by name or barcode, or type it in
export default function FoodPicker({ onSave }) {
  const [query, setQuery] = useState("");
  const [barcode, setBarcode] = useState("");
  const [results, setResults] = useState([]);
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState("");

  // Search USDA by name
  async function search(event) {
    event.preventDefault();
    setMessage("Searching…");
    setResults([]);
    try {
      const res = await api.get("/foods/", { params: { q: query } });
      setResults(res.data.results);
      setMessage(res.data.results.length ? "" : "No match. Enter it by hand.");
    } catch (err) {
      setMessage(err.response?.data?.detail || errorMessage(err));
    }
  }

  // Look up one product by barcode
  async function lookUp(event) {
    event.preventDefault();
    setMessage("Searching…");
    try {
      const res = await api.get(`/products/${barcode}/`);
      setDraft(res.data);
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.detail || errorMessage(err));
    }
  }

  async function save(item) {
    await onSave(item);
    // Only clear after the server has saved it
    setDraft(null);
    setResults([]);
    setQuery("");
    setBarcode("");
  }

  // Food is chosen or being typed, so show the form instead of the search
  if (draft) {
    return (
      <ItemForm item={draft} onSave={save} onCancel={() => setDraft(null)} />
    );
  }

  return (
    <div className="card space-y-4">
      <form onSubmit={search} className="flex items-end gap-2">
        <label className="grow font-medium">
          Search by name (USDA)
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />
        </label>
        <Button>Search</Button>
      </form>

      <form onSubmit={lookUp} className="flex items-end gap-2">
        <label className="grow font-medium">
          Barcode (Open Food Facts)
          <input
            className="input"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            inputMode="numeric"
            pattern="[0-9]{8,14}"
            title="8 to 14 digits"
            required
          />
        </label>
        <Button>Look up</Button>
      </form>

      <Button
        type="button"
        variant="outline"
        onClick={() => setDraft(/^\d{8,14}$/.test(barcode) ? { barcode } : {})}
      >
        Enter by hand
      </Button>

      {message && <p role="status">{message}</p>}

      <ul className="space-y-1">
        {results.map((food) => (
          <li key={food.source_id}>
            <button
              type="button"
              className="min-h-11 text-left underline"
              onClick={() => setDraft(food)}
            >
              {food.food_name}
              {food.brand && ` (${food.brand})`}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
