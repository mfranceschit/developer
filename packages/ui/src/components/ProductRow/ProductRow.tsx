import { panelClasses, type ProductThumbnail } from '../ProductPanel/ProductPanel';

export type ProductRowProps = {
  name: string;
  client?: string;
  clientLabel: string;
  tagline?: string;
  thumbnail?: ProductThumbnail;
  href: string;
  stack: string;
  kinds: string;
  className?: string;
  [dataAttr: `data-${string}`]: unknown;
};

/* A product with a single project: product and project merged into one linked panel. */
export function ProductRow({
  name,
  client,
  clientLabel,
  tagline,
  thumbnail,
  href,
  stack,
  kinds,
  className = '',
  ...dataProps
}: ProductRowProps) {
  return (
    <article className={[panelClasses, className].filter(Boolean).join(' ')} {...dataProps}>
      <a
        href={href}
        className="flex flex-wrap items-start justify-between gap-1.5 px-6 py-[22px] text-inherit no-underline transition-colors duration-200 hover:bg-[var(--surface-row-hover)] min-[821px]:flex-nowrap min-[821px]:gap-5"
      >
        <span className="flex min-w-0 items-start gap-4">
          {thumbnail && (
            <img
              src={thumbnail.src}
              alt={thumbnail.alt}
              loading="lazy"
              className="h-[60px] w-24 flex-none rounded-md border border-[var(--border-subtle)] object-cover"
            />
          )}
          <span className="min-w-0">
            <span className="block text-[19px] font-semibold leading-[1.3] text-[var(--text-heading)]">
              {name}
            </span>
            {client && (
              <span className="mt-1 block text-[13px] leading-normal text-[var(--text-muted)]">
                {clientLabel}: {client}
              </span>
            )}
            {tagline && (
              <span className="mt-1.5 block text-[14.5px] leading-[1.6] text-[var(--text-body)]">
                {tagline}
              </span>
            )}
            <span className="mt-2.5 block text-[13px] leading-normal text-[var(--text-muted)]">
              {stack}
            </span>
          </span>
        </span>
        <span className="w-full flex-none text-[13px] leading-[25px] text-[var(--text-kind)] min-[821px]:w-auto">
          {kinds}
        </span>
      </a>
    </article>
  );
}
