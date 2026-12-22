import { panelClasses } from '../ProductPanel/ProductPanel';

export type BuildStep = {
  name: string;
  href: string;
  kinds: string;
  tagline?: string;
  stack: string;
};

export type BuildStepsProps = {
  items: BuildStep[];
  className?: string;
};

export function BuildSteps({ items, className = '' }: BuildStepsProps) {
  return (
    <ol className={['m-0 list-none p-0', panelClasses, className].filter(Boolean).join(' ')}>
      {items.map((item, index) => (
        <li key={item.href} className={index > 0 ? 'border-t border-[var(--border-hairline)]' : ''}>
          <a
            href={item.href}
            className="grid grid-cols-[24px_minmax(0,1fr)] gap-3.5 px-6 py-[22px] text-inherit no-underline transition-colors duration-200 hover:bg-[var(--surface-row-hover)]"
          >
            <span className="text-[17px] font-semibold leading-[1.4] tabular-nums text-[var(--text-accent)]">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                <span className="text-[17px] font-semibold leading-[1.4] text-[var(--text-heading)]">
                  {item.name}
                </span>
                <span className="text-[13px] leading-6 text-[var(--text-kind)]">{item.kinds}</span>
              </span>
              {item.tagline && (
                <span className="mt-1.5 block text-[14.5px] leading-[1.65] text-[var(--text-body)]">
                  {item.tagline}
                </span>
              )}
              <span className="mt-2.5 block text-[13px] leading-normal text-[var(--text-muted)]">
                {item.stack}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}
