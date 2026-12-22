export type ProjectRowProps = {
  name: string;
  href: string;
  stack: string;
  kinds: string;
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
};

export function ProjectRow({ name, href, stack, kinds, className = '', ...dataProps }: ProjectRowProps) {
  return (
    <li
      className={['border-t border-[var(--border-hairline)]', className].filter(Boolean).join(' ')}
      {...dataProps}
    >
      <a
        href={href}
        className="flex flex-wrap items-center justify-between gap-1.5 px-6 py-[13px] text-inherit no-underline transition-colors duration-200 hover:bg-[var(--surface-row-hover)] min-[821px]:flex-nowrap min-[821px]:gap-5"
      >
        <span className="min-w-0">
          <span className="block text-[15px] font-medium leading-normal text-[var(--text-heading-strong)]">
            {name}
          </span>
          <span className="block text-[13px] leading-normal text-[var(--text-muted)]">{stack}</span>
        </span>
        <span className="w-full flex-none text-[13px] leading-normal text-[var(--text-kind)] min-[821px]:w-auto">
          {kinds}
        </span>
      </a>
    </li>
  );
}
