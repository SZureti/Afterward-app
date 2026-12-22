import { Link } from "react-router-dom";
import Button from "./Button";
import Logo from "./Logo";

// Header for visitors: logo, sign in and create account
export default function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between p-6">
      <Logo light />
      <nav className="flex items-center gap-4">
        <Link to="/login">Sign In</Link>
        <Button to="/register" variant="light">
          Create account
        </Button>
      </nav>
    </header>
  );
}
