import type { ReactNode } from 'react';

export type WorkChapterProps = {
  company: string;
  role: string;
  period: string;
  summary?: string;
  children?: ReactNode;
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
};

export function WorkChapter({
  company,
  role,
  period,
  summary,
  children,
  className = '',
  ...dataProps
}: WorkChapterProps) {
  return (
    <section
      className={[
        'grid grid-cols-1 gap-[18px] min-[821px]:grid-cols-[240px_minmax(0,1fr)] min-[821px]:gap-14',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...dataProps}
    >
      <div className="self-start min-[821px]:sticky min-[821px]:top-[104px]">
        <h2 className="m-0 mb-1.5 text-[22px] font-semibold leading-tight text-[var(--text-heading)]">
          {company}
        </h2>
        <p className="m-0 mb-1 text-sm leading-normal text-[var(--text-heading-strong)]">{role}</p>
        <p className="m-0 text-sm leading-normal tabular-nums text-[var(--text-muted)]">{period}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {summary && (
          <p className="m-0 mb-2 max-w-[640px] text-base leading-[1.7] text-[var(--text-body)]">
            {summary}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
