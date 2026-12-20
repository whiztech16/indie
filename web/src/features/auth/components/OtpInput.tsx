import { useState } from "react";

type Props = { value: string; onChange: (value: string) => void; length?: number; disabled?: boolean };

export function OtpInput({ value, onChange, length = 6, disabled }: Props) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);

  return (
    <div className="relative">
      <div className="flex gap-3" aria-hidden="true">
        {Array.from({ length }, (_, index) => (
          <div
            key={index}
            className={`flex h-14 flex-1 items-center justify-center rounded-lg border text-xl font-medium ${
              focused && index === active ? "border-black ring-1 ring-black" : "border-gray-300"
            }`}
          >
            {value[index] ?? ""}
          </div>
        ))}
      </div>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        disabled={disabled}
        aria-label={`${length}-digit code`}
        autoFocus
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
      />
    </div>
  );
}