import { useEffect, useId, useState, type ReactNode } from "react";

export function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
}

type Props = {
  label: string;
  accept: string;
  hint: string;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  children?: ReactNode;
};

export function FilePicker({ label, accept, hint, file, onChange, error, children }: Props) {
  const id = useId();

  return (
    <div>
      <p className="mb-2 font-medium">{label}</p>
      <div
        className={`rounded-lg border border-dashed bg-white p-4 ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {children}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label
            htmlFor={id}
            className="cursor-pointer rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:border-black"
          >
            {file ? "Choose a different file" : "Choose a file"}
          </label>
          <input
            id={id}
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          />
          {file && <span className="text-sm text-gray-600">{file.name}</span>}
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      ) : (
        <p className="mt-1 text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}