import { Link } from "react-router-dom";
import { isLoggedIn } from "../api";

// Shown for any address that does not exist
export default function NotFound() {
  const signedIn = isLoggedIn();

  return (
    <div className="auth-page flex items-center justify-center p-6">
      <main className="card w-full max-w-sm space-y-4">
        <h1 className="font-display text-3xl font-semibold">Page not found</h1>
        <p>That address does not exist, or the page has moved.</p>
        <Link
          to={signedIn ? "/dashboard" : "/"}
          className="inline-flex min-h-11 items-center underline"
        >
          {signedIn ? "Back to dashboard" : "Back to home"}
        </Link>
      </main>
    </div>
  );
}
