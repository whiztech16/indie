import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

type Props = {
  name: string;
  label: string;
  search: (query: string) => string[];
  defaultValue?: string;
  error?: string;
  emptyText?: string;
};

export function SearchSelect({
  name,
  label,
  search,
  defaultValue = "",
  error,
  emptyText = "Nothing found",
}: Readonly<Props>) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(defaultValue);
  const [query, setQuery] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const options = useMemo(
    () => search(query === selected ? "" : query),
    [search, query, selected],
  );

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, id]);

  function choose(option: string) {
    setSelected(option);
    setQuery(option);
    setOpen(false);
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
      if (option) choose(option);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery(selected);
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setQuery(selected);
        }
      }}
    >
      {/* Visible label so it lines up with the other fields */}
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-900">
        {label}
      </label>
      <input type="hidden" name={name} value={selected} />
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${id}-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          placeholder={label}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected("");
            setActive(0);
            setOpen(true);
          }}
          onFocus={(event) => {
            setOpen(true);
            event.target.select();
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={`w-full rounded-lg border bg-white px-4 py-3 pr-10 text-sm outline-none placeholder:text-gray-400 focus:border-black ${
            error ? "border-red-500" : "border-gray-300"
          }`}
        />
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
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
              aria-selected={option === selected}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(option)}
              className={`cursor-pointer px-4 py-2 text-sm ${index === active ? "bg-gray-100" : ""} ${
                option === selected ? "font-semibold" : ""
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
