import Button from "../components/Button";
import PublicHeader from "../components/PublicHeader";

// Not real data: Sample entries for the example card.
const example = [
  { title: "Lunch", detail: "12:40 PM · rice, vegetables", kind: "Meal" },
  { title: "Bloating", detail: "2:10 PM · severity 3/5", kind: "Symptom" },
  { title: "Dinner", detail: "7:00 PM · manually entered", kind: "Meal" },
];

const points = [
  {
    title: "Private by default",
    text: "Entries and notes belong to the account that wrote them. Other users can't see them. Your privacy is very important to us. We will never sell your data.",
  },
  {
    title: "Manual logging always works",
    text: "Look up a food or barcode, or just type it in.",
  },
  {
    title: "Easy to revisit",
    text: "Scroll back through your timeline of meals and symptoms.",
  },
];

// Public landing page
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-forest text-surface">
        <PublicHeader />
        <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:items-center">
          <div className="space-y-6">
            <h1 className="font-display text-5xl font-semibold leading-tight">
              A clear picture of what happened afterward.
            </h1>
            <p className="text-lg">
              Record meals and symptoms in a private journal. Review your own
              timeline. Increase your awareness.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button to="/register" variant="light">
                Start your journal
              </Button>
              <Button to="/login" variant="outline">
                I have an account
              </Button>
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-6 text-ink shadow-xl">
            <p className="text-sm uppercase tracking-wide">
              Example: today&apos;s journal
            </p>
            <ul className="mt-4 space-y-3">
              {example.map((item) => (
                <li
                  key={item.title}
                  className="flex items-center justify-between rounded-lg border border-ink/20 p-3"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm">{item.detail}</p>
                  </div>
                  <span className="rounded-full bg-ink/10 px-3 py-1 text-xs">
                    {item.kind}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              Your entries stay private. Timing is not proof of cause.
            </p>
          </div>
        </section>
      </div>

      <div className="bg-paper home-light flex-1">
        <section className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-3">
          {points.map((point) => (
            <div key={point.title}>
              <h2 className="font-display text-xl font-semibold">
                {point.title}
              </h2>
              <p className="mt-2">{point.text}</p>
            </div>
          ))}
        </section>
        <footer className="mx-auto max-w-6xl px-6 pb-10 text-sm">
          Afterward is a private journal to keep a record of meals and symptoms.
          It does not offer medical advice.
        </footer>
      </div>
    </div>
  );
}
