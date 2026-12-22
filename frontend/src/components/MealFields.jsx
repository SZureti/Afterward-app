import TextInput from "./TextInput";

// Shared by the new meal form and the edit meal form
export default function MealFields({ form, onChange }) {
  return (
    <>
      <TextInput
        label="Meal name"
        name="name"
        value={form.name}
        onChange={onChange}
        maxLength={120}
        required
      />
      <TextInput
        label="Eaten at"
        type="datetime-local"
        name="eaten_at"
        value={form.eaten_at}
        onChange={onChange}
        required
      />
      <label className="block font-medium">
        Notes (optional)
        <textarea
          className="input"
          name="notes"
          value={form.notes}
          onChange={onChange}
        />
      </label>
    </>
  );
}
