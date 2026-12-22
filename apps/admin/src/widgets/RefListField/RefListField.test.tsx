import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WeakReference } from '@/shared/types';
import { RefListField } from './RefListField';

// Mirrors zag's combobox `selectItem`: value change first, then the input is set to the label.
vi.mock('@mfranceschit/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mfranceschit/ui')>();
  function FakeCombobox<T>(props: {
    items: T[];
    itemToString: (item: T) => string;
    itemToValue: (item: T) => string;
    placeholder?: string;
    onValueChange?: (value: string[]) => void;
    onInputValueChange?: (value: string) => void;
  }) {
    return (
      <div>
        <input placeholder={props.placeholder} readOnly />
        {props.items.map((item) => (
          <button
            key={props.itemToValue(item)}
            type="button"
            role="option"
            aria-selected={false}
            onClick={() => {
              props.onValueChange?.([props.itemToValue(item)]);
              props.onInputValueChange?.(props.itemToString(item));
            }}
          >
            {props.itemToString(item)}
          </button>
        ))}
      </div>
    );
  }
  return { ...actual, Combobox: FakeCombobox };
});

type Item = { _id: string; name: string };

const items: Item[] = [
  { _id: 'p1', name: 'Backend' },
  { _id: 'p2', name: 'Frontend' },
];

const ref = (id: string): WeakReference => ({ _type: 'reference', _ref: id, _weak: true, _key: id });

function Harness({ initial = [], loading = false }: { initial?: WeakReference[]; loading?: boolean }) {
  const [value, setValue] = useState(initial);
  const listed = new Set(value.map((v) => v._ref));
  return (
    <RefListField
      value={value}
      onChange={setValue}
      candidates={items.filter((item) => !listed.has(item._id))}
      all={loading ? [] : items}
      getLabel={(item) => item.name}
      addPlaceholder="Add a project"
      loading={loading}
    />
  );
}

afterEach(cleanup);

describe('RefListField', () => {
  it('shows a loading state instead of missing rows and the picker while lists load', () => {
    render(<Harness initial={[ref('p1')]} loading />);
    expect(screen.getByText('Loading…')).toBeTruthy();
    expect(screen.queryByText('Missing item')).toBeNull();
    expect(screen.queryByPlaceholderText('Add a project')).toBeNull();
  });

  it('offers the remaining items after an add instead of filtering by the added label', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('option', { name: 'Backend' }));
    expect(screen.getByText('Backend')).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Frontend' })).toBeTruthy();
  });
});
