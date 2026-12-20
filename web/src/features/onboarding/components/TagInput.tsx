import { useId, useState, type KeyboardEvent } from "react";

type Props = {
  label: string;
  placeholder?: string;
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  hint?: string;
  error?: string;
};

export function TagInput({ label, placeholder, value, onChange, max, hint, error }: Props) {
  const id = useId();
  const [text, setText] = useState("");

  function add(raw: string) {
    const next = [...value];
    for (const item of raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)) {
      const exists = next.some((existing) => existing.toLowerCase() === item.toLowerCase());
      if (!exists && next.length < max) next.push(item);
    }
    onChange(next);
    setText("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      if (text.trim()) add(text);
    } else if (event.key === "Backspace" && !text && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-900">
        {label}
      </label>
      <div
        className={`flex flex-wrap items-center gap-2 rounded-xl border bg-white px-3 py-2 transition focus-within:ring-2 ${
          error
            ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-100"
            : "border-slate-200 focus-within:border-stone-900 focus-within:ring-stone-900/10"
        }`}
      >
        {value.map((item) => (
          <span
            key={item}
            className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
          >
            {item}
            <button
              type="button"
              aria-label={`Remove ${item}`}
              onClick={() => onChange(value.filter((existing) => existing !== item))}
              className="cursor-pointer text-slate-400 hover:text-slate-900"
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          placeholder={value.length === 0 ? (placeholder ?? label) : "Add another..."}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (text.trim()) add(text);
          }}
          disabled={value.length >= max}
          className="min-w-32 flex-1 bg-transparent py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
