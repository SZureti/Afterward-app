// The values match the choices in journal/models.py
export const SYMPTOM_TYPES = [
  ["bloating", "Bloating"],
  ["swelling", "Swelling (face, hands or feet)"],
  ["stomach_pain", "Stomach pain"],
  ["nausea", "Nausea"],
  ["diarrhea", "Diarrhea"],
  ["constipation", "Constipation"],
  ["heartburn", "Heartburn"],
  ["headache", "Headache"],
  ["fatigue", "Fatigue"],
  ["skin", "Skin reaction"],
  ["other", "Other"],
];

// Show the typed description for "other", otherwise show the label
export function symptomName(symptom) {
  if (symptom.symptom_type === "other") return symptom.custom_type;
  const match = SYMPTOM_TYPES.find(([value]) => value === symptom.symptom_type);
  return match ? match[1] : symptom.symptom_type;
}

// Show the stored UTC time in the user's own time zone and format
export function formatTime(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The server sends UTC, but the date picker needs local time.
// getTimezoneOffset() is the minutes between UTC and local.
// Use toISOString() to print the local clock time.
export function toLocalInput(value = new Date()) {
  const date = new Date(value);
  // subtract the minutes between UTC and local time
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  // Keep "YYYY-MM-DDTHH:mm", as the only format the picker accepts
  return date.toISOString().slice(0, 16);
}

// One format for the lists, so meals and symptoms can be shown together
export function mealEntry(meal) {
  const count = meal.items.length;
  return {
    id: meal.id,
    to: `/meals/${meal.id}`,
    kind: "Meal",
    title: meal.name,
    detail: `${count} ${count === 1 ? "food" : "foods"}`,
    when: meal.eaten_at,
  };
}

export function symptomEntry(symptom) {
  return {
    id: symptom.id,
    to: `/symptoms/${symptom.id}`,
    kind: "Symptom",
    title: symptomName(symptom),
    detail: `severity ${symptom.severity}/5`,
    when: symptom.started_at,
  };
}
