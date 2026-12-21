import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../api";
import Logo from "./Logo";

// Links for signed-in pages
const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/timeline", label: "Timeline" },
  { to: "/meals", label: "Meals" },
  { to: "/symptoms", label: "Symptoms" },
  { to: "/account", label: "Account" },
];

export default function AppHeader() {
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="border-b border-ink/10 bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Logo to="/dashboard" />
        <nav className="flex items-center gap-6">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? "font-semibold" : "")}
            >
              {link.label}
            </NavLink>
          ))}
          <button onClick={handleLogout} className="underline">
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}
