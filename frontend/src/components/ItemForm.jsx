import { useState } from "react";
import api, { errorMessage } from "../api";
import Button from "./Button";
import TextInput from "./TextInput";

// Turn a lookup result or a saved food into text for the inputs
function toForm(item) {
  return {
    food_name: item.food_name || "",
    brand: item.brand || "",
    portion: item.portion || "",
    ingredients: item.ingredients || "",
    allergens: (item.allergens || []).join(", "),
    source: item.source || "manual",
    source_id: item.source_id || "",
    barcode: item.barcode || "",
  };
}

// Reverse allergens back to a list, and empty barcode to null
function toPayload(form) {
  return {
    ...form,
    allergens: form.allergens
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean),
    barcode: form.barcode || null,
  };
}

// Add or edit a food. onSave: send it to the server.
export default function ItemForm({ item, onSave, onCancel }) {
  const [form, setForm] = useState(() => toForm(item));
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }
  // Ask Open Food Facts again for the allergens of this barcode
  async function checkAllergens() {
    setMessage("Checking…");
    try {
      const res = await api.get(`/products/${form.barcode}/`);
      const found = res.data.allergens;
      if (found.length) {
        // Keep what was typed and add anything new from Open Food Facts
        setForm((old) => {
          const typed = old.allergens
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean);
          const have = typed.map((word) => word.toLowerCase());
          const added = found.filter((a) => !have.includes(a.toLowerCase()));
          return { ...old, allergens: [...typed, ...added].join(", ") };
        });
        setMessage(
          "Added from Open Food Facts to what you entered. Check the package too.",
        );
      } else {
        setMessage(
          "None listed at this time. But of course, that does not mean there are none.",
        );
      }
    } catch (err) {
      setMessage(err.response?.data?.detail || errorMessage(err));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await onSave(toPayload(form));
    } catch (err) {
      setMessage(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-3">
      <TextInput
        label="Food name"
        name="food_name"
        value={form.food_name}
        onChange={handleChange}
        maxLength={200}
        required
      />
      <TextInput
        label="Brand"
        name="brand"
        value={form.brand}
        onChange={handleChange}
        maxLength={120}
      />
      <TextInput
        label="Portion"
        name="portion"
        value={form.portion}
        onChange={handleChange}
        maxLength={60}
      />
      <label className="block font-medium">
        Ingredients
        <textarea
          className="input"
          name="ingredients"
          value={form.ingredients}
          onChange={handleChange}
          placeholder="Unknown"
        />
      </label>
      <TextInput
        label="Allergens (separated by commas)"
        name="allergens"
        value={form.allergens}
        onChange={handleChange}
        placeholder="Unknown"
      />
      {/* Only foods that have a barcode can be checked */}
      {form.barcode && (
        <Button type="button" variant="outline" onClick={checkAllergens}>
          Check allergens
        </Button>
      )}
      {message && <p role="status">{message}</p>}
      <div className="flex gap-3">
        <Button disabled={saving}>{saving ? "Saving…" : "Save food"}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
