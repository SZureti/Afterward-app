import { useEffect, useState } from "react";
import api from "../api";
import Button from "../components/Button";

// Greeting that depends on the time of day
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function Dashboard() {
  const [user, setUser] = useState(null);
  // null means not loaded, so a zero is only shown when it is real
  const [meals, setMeals] = useState(null);
  const [symptoms, setSymptoms] = useState(null);
  const [error, setError] = useState("");

  // Load the account and both lists once, when the page opens
  useEffect(() => {
    Promise.all([
      api.get("/users/me/"),
      api.get("/meals/"),
      api.get("/symptoms/"),
    ])
      .then(([me, mealRes, symptomRes]) => {
        setUser(me.data);
        setMeals(mealRes.data);
        setSymptoms(symptomRes.data);
      })
      .catch(() => setError("The dashboard couldn't be loaded."));
  }, []);

  // Newest five entries from both lists, mixed together
  const recent = [
    ...(meals?.results ?? []).map((m) => ({
      id: m.id,
      kind: "Meal",
      title: m.name,
      detail: "",
      when: m.eaten_at,
    })),
    ...(symptoms?.results ?? []).map((s) => ({
      id: s.id,
      kind: "Symptom",
      title: (s.custom_type || s.symptom_type).replace("_", " "),
      detail: ` · severity ${s.severity}/5`,
      when: s.started_at,
    })),
  ]
    .sort((a, b) => new Date(b.when) - new Date(a.when))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide">Today</p>
          <h1 className="font-display text-4xl font-semibold">
            {greeting()}
            {user?.first_name ? `, ${user.first_name}` : ""}
          </h1>
          <p>Your private journal at a glance.</p>
        </div>
        <div className="flex gap-3">
          <Button to="/meals/new" variant="light">
            + Log meal
          </Button>
          <Button to="/symptoms/new" variant="outline">
            + Log symptom
          </Button>
        </div>
      </div>

      {error && (
        <div className="card">
          <p role="alert" className="text-red-700">
            {error}
          </p>
        </div>
      )}

      {!error && !meals && <p>Loading…</p>}

      {meals && symptoms && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card">
              <p className="font-medium">Meals logged</p>
              <p className="text-3xl font-semibold">{meals.count}</p>
            </div>
            <div className="card">
              <p className="font-medium">Symptom episodes</p>
              <p className="text-3xl font-semibold">{symptoms.count}</p>
            </div>
          </div>

          <section className="card">
            <h2 className="font-display text-xl font-semibold">
              Recent entries
            </h2>
            {recent.length === 0 ? (
              <p className="mt-3">
                Nothing logged yet. Start with a meal or a symptom.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {recent.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap justify-between gap-x-4"
                  >
                    <span className="min-w-0 wrap-anywhere capitalize">
                      {entry.title}
                      {entry.detail}
                    </span>
                    <span className="text-sm">
                      {new Date(entry.when).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
