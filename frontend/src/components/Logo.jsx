import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

// Invert the logo for dark backgrounds
export default function Logo({ to = "/", light = false }) {
  return (
    <Link to={to} className="flex min-h-11 items-center gap-2">
      {/* Empty alt: the brand name is already next to it */}
      <img
        src={logo}
        alt=""
        className={`h-8 ${light ? "brightness-0 invert" : ""}`}
      />
      <span className="font-display text-2xl font-semibold">Afterward</span>
    </Link>
  );
}
