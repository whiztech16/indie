type Props = { eyebrow?: string; title: string; subtitle?: string };

export function AuthHeading({ eyebrow, title, subtitle }: Props) {
  return (
    <div>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">{eyebrow}</p>
      )}
      <h1 className={`${eyebrow ? "mt-2 text-4xl" : "text-5xl"} font-normal tracking-tight`}>
        {title}
      </h1>
      {subtitle && <p className="mt-3 text-gray-600">{subtitle}</p>}
    </div>
  );
}