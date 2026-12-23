import { Link } from "react-router-dom";

// Colors for each variant of button
const styles = {
  solid: "bg-accent text-white",
  outline: "border border-current",
  light: "paper text-accent shadow-sm",
};

// One button for the whole site. With "to" it is a link, otherwise a button.
export default function Button({
  to,
  variant = "solid",
  className = "",
  ...props
}) {
  const classes = `inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-center font-medium disabled:opacity-50 ${styles[variant]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  return <button className={classes} {...props} />;
}
