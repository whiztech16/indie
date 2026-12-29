import type { ReactNode } from "react";

type Props = { label: string; required?: boolean; error?: string; children: ReactNode };

export function Field({ label, required, error, children }: Props) {
  return (
    <div>
      <p className="mb-2 text-base font-semibold">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </p>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}