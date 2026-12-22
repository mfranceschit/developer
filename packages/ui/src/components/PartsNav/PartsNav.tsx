export type PartsNavItem = { name: string; href: string; current?: boolean };

export type PartsNavProps = {
  title: string;
  items: PartsNavItem[];
  className?: string;
};

export function PartsNav({ title, items, className = '' }: PartsNavProps) {
  return (
    <nav
      aria-label={title}
      className={['border-t border-[var(--border-default)] pt-[18px]', className].filter(Boolean).join(' ')}
    >
      <p className="m-0 mb-1 text-[13px] text-[var(--text-muted)]">{title}</p>
      <ol className="m-0 list-none p-0">
        {items.map((item, index) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={[
                'flex min-h-[44px] items-center gap-3 text-sm no-underline',
                item.current
                  ? 'font-semibold text-[var(--mf-white)]'
                  : 'font-normal text-[var(--text-body)] hover:text-[var(--mf-white)]',
              ].join(' ')}
            >
              <span
                className={[
                  'w-3 tabular-nums',
                  item.current ? 'text-[var(--text-accent)]' : 'text-[var(--text-muted)]',
                ].join(' ')}
              >
                {index + 1}
              </span>
              <span
                className={[
                  'border-b-2 py-0.5',
                  item.current ? 'border-[var(--border-current)]' : 'border-transparent',
                ].join(' ')}
              >
                {item.name}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
