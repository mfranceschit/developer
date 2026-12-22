export type FilterChipOption = {
  value: string;
  label: string;
  count?: number;
  pressed?: boolean;
};

export type FilterChipsProps = {
  label: string;
  options: FilterChipOption[];
  className?: string;
};

// Pressed styling hangs off aria-pressed so a script can toggle state by flipping one attribute.
const chipClasses =
  'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-4 ' +
  'font-sans text-sm font-medium transition-colors duration-200 ' +
  'border-[var(--border-btn-neutral)] bg-[var(--surface-panel)] text-[var(--text-body)] ' +
  'hover:border-[var(--border-hover-accent)] hover:text-[var(--mf-white)] ' +
  'aria-pressed:border-[var(--border-chip-pressed)] aria-pressed:bg-[var(--surface-chip-pressed)] ' +
  'aria-pressed:text-[var(--mf-white)] focus-visible:shadow-focus outline-hidden';

export function FilterChips({ label, options, className = '' }: FilterChipsProps) {
  return (
    <div role="group" aria-label={label} className={['flex flex-wrap gap-2', className].filter(Boolean).join(' ')}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.pressed ?? false}
          data-filter-value={option.value}
          className={chipClasses}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="tabular-nums opacity-75">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
