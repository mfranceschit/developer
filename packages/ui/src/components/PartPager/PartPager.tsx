import { panelClasses } from '../ProductPanel/ProductPanel';

export type PartLink = { label: string; name: string; href: string };

export type PartPagerProps = {
  label: string;
  previous?: PartLink;
  next?: PartLink;
  className?: string;
};

export function PartPager({ label, previous, next, className = '' }: PartPagerProps) {
  const links = [
    previous && { link: previous, align: 'text-left' },
    next && { link: next, align: 'text-right' },
  ].filter((entry): entry is { link: PartLink; align: string } => Boolean(entry));
  if (links.length === 0) return null;

  return (
    <nav aria-label={label} className={['flex flex-wrap gap-4', className].filter(Boolean).join(' ')}>
      {links.map(({ link, align }) => (
        <a
          key={link.href}
          href={link.href}
          className={[panelClasses, 'block flex-[1_1_220px] px-5 py-4 no-underline', align].join(' ')}
        >
          <span className="block text-[13px] leading-normal text-[var(--text-muted)]">{link.label}</span>
          <span className="mt-0.5 block text-base font-semibold leading-normal text-[var(--text-heading)]">
            {link.name}
          </span>
        </a>
      ))}
    </nav>
  );
}
