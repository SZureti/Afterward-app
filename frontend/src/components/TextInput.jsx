import { useId, useState } from "react";

// Private password fields with show button
export default function TextInput({ label, type = "text", ...props }) {
  // A unique id links the label to its input
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          className="min-h-11 w-full rounded border bg-surface p-2"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="min-h-11 min-w-11 underline"
            onClick={() => setVisible(!visible)}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}
