import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import Button from "../components/Button";
import FoodPicker from "../components/FoodPicker";
import ItemForm from "../components/ItemForm";
import MealFields from "../components/MealFields";
import { formatTime, toLocalInput } from "../format";

export default function MealDetail() {
  // The meal's id comes from the address (/meals/<id>)
  const { id } = useParams();
  const navigate = useNavigate();
  const [meal, setMeal] = useState(null);
  // null unless the meal is being edited
  const [form, setForm] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState("");

  // Fetch the meal and its foods
  const load = useCallback(async () => {
    const res = await api.get(`/meals/${id}/`);
    setMeal(res.data);
  }, [id]);

  useEffect(() => {
    load().catch(() => setError("That meal couldn't be found."));
  }, [load]);

  // Copy the saved meal into the form so it can be edited
  function startEdit() {
    setForm({
      name: meal.name,
      eaten_at: toLocalInput(meal.eaten_at),
      notes: meal.notes,
    });
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function saveMeal(event) {
    event.preventDefault();
    setError("");
    try {
      await api.patch(`/meals/${id}/`, {
        ...form,
        eaten_at: new Date(form.eaten_at).toISOString(),
      });
      await load();
      setForm(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // Confirm deletion first, naming the meal and how many foods go with it
  async function deleteMeal() {
    const question = `Delete "${meal.name}" and its ${meal.items.length} food(s)?`;
    if (!window.confirm(question)) return;
    try {
      await api.delete(`/meals/${id}/`);
      navigate("/meals");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // Foods are saved to the server, then the meal is loaded again
  async function addItem(item) {
    await api.post(`/meals/${id}/items/`, item);
    await load();
  }

  async function updateItem(item) {
    await api.patch(`/meals/${id}/items/${editingItem}/`, item);
    await load();
    setEditingItem(null);
  }

  async function removeItem(item) {
    if (!window.confirm(`Remove "${item.food_name}" from this meal?`)) return;
    try {
      await api.delete(`/meals/${id}/items/${item.id}/`);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // Nothing to show until the meal has loaded
  if (!meal) {
    return error ? (
      <p role="alert">
        {error} <Link to="/meals">Back to meals</Link>
      </p>
    ) : (
      <p>Loading…</p>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {error && <p role="alert">{error}</p>}

      {form ? (
        <form onSubmit={saveMeal} className="card space-y-4">
          <MealFields form={form} onChange={handleChange} />
          <div className="flex gap-3">
            <Button>Save meal</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setForm(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="card space-y-2">
          <h1 className="font-display text-3xl font-semibold">{meal.name}</h1>
          <p>{formatTime(meal.eaten_at)}</p>
          {meal.notes && <p>{meal.notes}</p>}
          <div className="flex gap-3">
            <Button onClick={startEdit}>Edit meal</Button>
            <Button variant="outline" onClick={deleteMeal}>
              Delete meal
            </Button>
          </div>
        </div>
      )}

      <h2 className="font-display text-xl font-semibold">Foods</h2>
      {/* Each food is either shown or, while being edited, an edit form */}
      {meal.items.map((item) =>
        item.id === editingItem ? (
          <ItemForm
            key={item.id}
            item={item}
            onSave={updateItem}
            onCancel={() => setEditingItem(null)}
          />
        ) : (
          <div key={item.id} className="card">
            <p className="font-medium">{item.food_name}</p>
            <p className="text-sm">
              {[item.brand, item.portion].filter(Boolean).join(" · ")}
            </p>
            <p className="text-sm">
              Allergens: {item.allergens.join(", ") || "unknown"}
            </p>
            <div className="flex gap-4">
              <button
                className="underline"
                onClick={() => setEditingItem(item.id)}
              >
                Edit
              </button>
              <button className="underline" onClick={() => removeItem(item)}>
                Remove
              </button>
            </div>
          </div>
        ),
      )}

      <h2 className="font-display text-xl font-semibold">Add a food</h2>
      <FoodPicker onSave={addItem} />
    </div>
  );
}
