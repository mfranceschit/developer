import type { ReactNode } from 'react';

export type ProductThumbnail = { src: string; alt: string };

export type ProductPanelProps = {
  name: string;
  client?: string;
  clientLabel: string;
  tagline?: string;
  thumbnail?: ProductThumbnail;
  href?: string;
  viewLabel: string;
  viewText?: string;
  children?: ReactNode;
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
};

export const panelClasses =
  'overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] ' +
  'transition-[border-color,box-shadow] duration-200 hover:border-[var(--border-hover-accent)] ' +
  'hover:shadow-[var(--shadow-glow-primary)]';

export function ProductPanel({
  name,
  client,
  clientLabel,
  tagline,
  thumbnail,
  href,
  viewLabel,
  viewText = 'View →',
  children,
  className = '',
  ...dataProps
}: ProductPanelProps) {
  return (
    <article className={[panelClasses, className].filter(Boolean).join(' ')} {...dataProps}>
      <div className="flex items-start justify-between gap-4 px-6 pb-[18px] pt-[22px]">
        <div className="flex min-w-0 items-start gap-4">
          {thumbnail && (
            <img
              src={thumbnail.src}
              alt={thumbnail.alt}
              loading="lazy"
              className="h-[60px] w-24 flex-none rounded-md border border-[var(--border-subtle)] object-cover"
            />
          )}
          <div className="min-w-0">
            <h3 className="m-0 text-[19px] font-semibold leading-[1.3] text-[var(--text-heading)]">
              {name}
            </h3>
            {client && (
              <p className="m-0 mt-1 text-[13px] leading-normal text-[var(--text-muted)]">
                {clientLabel}: {client}
              </p>
            )}
            {tagline && (
              <p className="m-0 mt-1.5 text-[14.5px] leading-[1.6] text-[var(--text-body)]">
                {tagline}
              </p>
            )}
          </div>
        </div>
        {href && (
          <a
            href={href}
            aria-label={viewLabel}
            className="-mt-2.5 flex-none whitespace-nowrap py-3 pl-3 text-sm font-semibold text-[var(--accent-birch-500)] no-underline hover:text-[var(--accent-birch-300)]"
          >
            {viewText}
          </a>
        )}
      </div>
      <ol className="m-0 list-none p-0">{children}</ol>
    </article>
  );
}
