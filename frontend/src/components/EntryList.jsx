import { Link } from "react-router-dom";
import { formatTime } from "../format";

// Meals and symptoms in a list. null means still loading.
export default function EntryList({ entries, empty }) {
  if (entries === null) return <p>Loading…</p>;
  if (entries.length === 0) return <p>{empty}</p>;

  return (
    <ul className="space-y-2">
      {entries.map((entry) => (
        <li key={entry.id}>
          <Link
            to={entry.to}
            className="card flex flex-wrap justify-between gap-x-4 gap-y-1"
          >
            <span className="min-w-0 wrap-anywhere">
              <span className="block font-medium">{entry.title}</span>
              <span className="text-sm">
                {entry.kind} · {entry.detail}
              </span>
            </span>
            <span className="text-sm">{formatTime(entry.when)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
