import { Combobox, OrderedList } from '@mfranceschit/ui';
import { useState } from 'react';
import { toPublishedId } from '@/shared/lib/ids';
import { normalizeSearch } from '@/shared/lib/workFilters';
import { toWeakRef } from '@/shared/lib/workRelations';
import type { WeakReference } from '@/shared/types';

const MISSING = 'Missing item';

export function RefListField<T extends { _id: string }>({
  value,
  onChange,
  candidates,
  all,
  getLabel,
  addPlaceholder,
}: {
  value: WeakReference[];
  onChange: (next: WeakReference[]) => void;
  candidates: T[];
  all: T[];
  getLabel: (item: T) => string;
  addPlaceholder: string;
}) {
  const [query, setQuery] = useState('');
  const [pickerKey, setPickerKey] = useState(0);
  const byId = new Map(all.map((item) => [toPublishedId(item._id), item]));
  const labelOf = (link: WeakReference) => {
    const item = byId.get(link._ref);
    return item ? getLabel(item) : MISSING;
  };
  const needle = normalizeSearch(query);
  const options = candidates.filter((item) => normalizeSearch(getLabel(item)).includes(needle));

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
        <Combobox<T>
          key={pickerKey}
          items={options}
          itemToString={getLabel}
          itemToValue={(item) => item._id}
          value={[]}
          placeholder={addPlaceholder}
          onInputValueChange={setQuery}
          onValueChange={(selected) => {
            const id = selected[0];
            if (!id) return;
            onChange([...value, toWeakRef(id)]);
            setQuery('');
            setPickerKey((key) => key + 1);
          }}
        />
      }
    />
  );
}
