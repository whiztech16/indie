import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  max: number;
  search: (query: string) => string[];
  hint?: string;
  error?: string;
  emptyText?: string;
};

export function SearchTags({
  label,
  value,
  onChange,
  max,
  search,
  hint,
  error,
  emptyText = "Nothing found",
}: Readonly<Props>) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const options = useMemo(
    () => search(query).filter((option) => !value.includes(option)),
    [search, query, value],
  );

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  function add(option: string) {
    if (value.length < max) onChange([...value, option]);
    setQuery("");
    setActive(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = options[active];
      if (option) add(option);
    } else if (event.key === "Backspace" && !query && value.length > 0) {
      onChange(value.slice(0, -1));
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setQuery("");
        }
      }}
    >
      <div
        className={`flex flex-wrap items-center gap-2 rounded-lg border bg-white px-3 py-2.5 focus-within:border-black ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        {value.map((item) => (
          <span
            key={item}
            className="flex items-center gap-1 rounded-md bg-gray-100 px-2.5 py-1 text-sm"
          >
            {item}
            <button
              type="button"
              aria-label={`Remove ${item}`}
              onClick={() => onChange(value.filter((existing) => existing !== item))}
              className="text-gray-500 hover:text-black"
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-label={label}
          aria-activedescendant={open && options[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          placeholder={value.length === 0 ? label : ""}
          value={query}
          disabled={value.length >= max}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="min-w-32 flex-1 bg-transparent py-1 outline-none placeholder:text-gray-400"
        />
      </div>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          {options.length === 0 && <li className="px-4 py-2 text-sm text-gray-500">{emptyText}</li>}
          {options.map((option, index) => (
            <li
              key={option}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => add(option)}
              className={`cursor-pointer px-4 py-2 ${index === active ? "bg-gray-100" : ""}`}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}
