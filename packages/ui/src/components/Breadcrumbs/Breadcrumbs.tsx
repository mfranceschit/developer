export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  label: string;
  className?: string;
};

const linkClasses =
  'inline-flex min-h-[44px] items-center text-[var(--accent-birch-500)] no-underline ' +
  'transition-colors duration-200 hover:text-[var(--accent-birch-300)]';

export function Breadcrumbs({ items, label, className = '' }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0 text-sm text-[var(--text-muted)]">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <a href={item.href} className={linkClasses}>
                {item.label}
              </a>
            ) : (
              <span aria-current="page" className="text-[var(--text-heading-strong)]">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
