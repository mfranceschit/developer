import type { ReactNode } from 'react';

import { Button } from '../Button/Button';

export type OrderedListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  onChange: (next: T[]) => void;
  footer?: ReactNode;
  emptyText?: string;
  className?: string;
};

function move<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function OrderedList<T>({
  items,
  getKey,
  getLabel,
  renderItem,
  onChange,
  footer,
  emptyText = 'Nothing added yet',
  className = '',
}: OrderedListProps<T>) {
  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      {items.length === 0 ? (
        <p className="font-sans text-sm text-[var(--text-muted)]">{emptyText}</p>
      ) : (
        <ol className="flex flex-col rounded-md border border-[var(--border-subtle)]">
          {items.map((item, index) => {
            const label = getLabel(item);
            return (
              <li
                key={getKey(item)}
                className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-3 py-2 last:border-b-0"
              >
                <span className="w-6 font-sans text-xs text-[var(--text-muted)]">{index + 1}</span>
                <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Move ${label} up`}
                    disabled={index === 0}
                    onClick={() => onChange(move(items, index, index - 1))}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Move ${label} down`}
                    disabled={index === items.length - 1}
                    onClick={() => onChange(move(items, index, index + 1))}
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${label}`}
                    onClick={() => onChange(items.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {footer}
    </div>
  );
}
