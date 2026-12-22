import { Combobox, OrderedList } from '@mfranceschit/ui';
import { useState } from 'react';
import { toPublishedId } from '@/shared/lib/ids';
import { normalizeSearch } from '@/shared/lib/workFilters';
import { toWeakRef } from '@/shared/lib/workRelations';
import type { WeakReference } from '@/shared/types';

const MISSING = 'Missing item';

// Holds its own query so that, when it is remounted after an add, the label the combobox writes
// into its input after selecting lands on the old instance instead of filtering the new one.
function RefPicker<T extends { _id: string }>({
  candidates,
  getLabel,
  placeholder,
  onPick,
}: {
  candidates: T[];
  getLabel: (item: T) => string;
  placeholder: string;
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const needle = normalizeSearch(query);
  const options = candidates.filter((item) => normalizeSearch(getLabel(item)).includes(needle));

  return (
    <Combobox<T>
      items={options}
      itemToString={getLabel}
      itemToValue={(item) => item._id}
      value={[]}
      placeholder={placeholder}
      onInputValueChange={setQuery}
      onValueChange={(selected) => {
        if (selected[0]) onPick(selected[0]);
      }}
    />
  );
}

export function RefListField<T extends { _id: string }>({
  value,
  onChange,
  candidates,
  all,
  getLabel,
  addPlaceholder,
  loading = false,
}: {
  value: WeakReference[];
  onChange: (next: WeakReference[]) => void;
  candidates: T[];
  all: T[];
  getLabel: (item: T) => string;
  addPlaceholder: string;
  loading?: boolean;
}) {
  const [pickerKey, setPickerKey] = useState(0);

  if (loading) {
    return <p className="font-sans text-sm text-[var(--text-muted)]">Loading…</p>;
  }

  const byId = new Map(all.map((item) => [toPublishedId(item._id), item]));
  const labelOf = (link: WeakReference) => {
    const item = byId.get(link._ref);
    return item ? getLabel(item) : MISSING;
  };

  return (
    <OrderedList<WeakReference>
      items={value}
      getKey={(link) => link._key}
      getLabel={labelOf}
      renderItem={(link) => (
        <span
          className={
            byId.has(link._ref)
              ? 'font-sans text-sm text-[var(--text-body)]'
              : 'font-sans text-sm text-[var(--text-muted)] italic'
          }
        >
          {labelOf(link)}
        </span>
      )}
      onChange={onChange}
      footer={
        <RefPicker<T>
          key={pickerKey}
          candidates={candidates}
          getLabel={getLabel}
          placeholder={addPlaceholder}
          onPick={(id) => {
            onChange([...value, toWeakRef(id)]);
            setPickerKey((key) => key + 1);
          }}
        />
      }
    />
  );
}
