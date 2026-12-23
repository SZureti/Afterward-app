import { SYMPTOM_TYPES } from "../format";
import TextInput from "./TextInput";

// Shared by the new symptom form and the edit symptom form
export default function SymptomFields({ form, onChange }) {
  return (
    <>
      <label className="block font-medium">
        Symptom
        <select
          className="input"
          name="symptom_type"
          value={form.symptom_type}
          onChange={onChange}
          required
        >
          <option value="">Choose one</option>
          {SYMPTOM_TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      {/* The description box only appears for "Other" */}
      {form.symptom_type === "other" && (
        <TextInput
          label="Describe it"
          name="custom_type"
          value={form.custom_type}
          onChange={onChange}
          maxLength={60}
          required
        />
      )}
      <fieldset>
        <legend className="font-medium">Severity (1 is mild, 5 is severe)</legend>
        <div className="flex items-center gap-2">
          {["1", "2", "3", "4", "5"].map((number) => (
            <label
              key={number}
              className="flex min-h-11 min-w-11 items-center justify-center gap-1"
            >
              <input
                type="radio"
                name="severity"
                value={number}
                checked={form.severity === number}
                onChange={onChange}
                required
              />
              {number}
            </label>
          ))}
        </div>
      </fieldset>
      <TextInput
        label="Date and time it started (use the calendar icon)"
        type="datetime-local"
        name="started_at"
        value={form.started_at}
        onChange={onChange}
        required
      />
      <TextInput
        label="Duration in minutes (optional)"
        type="number"
        min="0"
        name="duration_minutes"
        value={form.duration_minutes}
        onChange={onChange}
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
