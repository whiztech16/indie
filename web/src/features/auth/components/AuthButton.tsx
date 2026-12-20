import type { ButtonHTMLAttributes } from "react";

export function AuthButton({ className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`w-full rounded-full bg-stone-900 py-3.5 text-base font-medium text-white transition hover:bg-black disabled:opacity-60 ${className}`}
      {...rest}
    />
  );
}