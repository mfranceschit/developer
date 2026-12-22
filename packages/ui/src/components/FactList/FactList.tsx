export type FactGroup = { label: string; lines: string[] };

export type FactListProps = {
  groups: FactGroup[];
  className?: string;
};

export function FactList({ groups, className = '' }: FactListProps) {
  return (
    <dl className={['m-0 flex flex-col gap-6', className].filter(Boolean).join(' ')}>
      {groups.map((group) => (
        <div key={group.label}>
          <dt className="mb-1.5 text-[13px] text-[var(--text-muted)]">{group.label}</dt>
          {group.lines.map((line, index) => (
            <dd
              key={`${group.label}-${index}`}
              className={
                index === 0
                  ? 'm-0 mb-1 text-[17px] font-semibold text-[var(--text-heading)]'
                  : 'm-0 mb-1 text-sm leading-normal text-[var(--text-muted)]'
              }
            >
              {line}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}
