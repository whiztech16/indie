type Props = { title: string; description?: string; noindex?: boolean };

export function Seo({ title, description, noindex }: Props) {
  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
}