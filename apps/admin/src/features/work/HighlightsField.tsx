import { Button, LocaleField, OrderedList } from '@mfranceschit/ui';
import type { Highlight } from '@/shared/types';

export function HighlightsField({
  value,
  onChange,
}: {
  value: Highlight[];
  onChange: (next: Highlight[]) => void;
}) {
  const update = (key: string, patch: Partial<Highlight>) =>
    onChange(value.map((item) => (item._key === key ? { ...item, ...patch } : item)));

  return (
    <OrderedList<Highlight>
      items={value}
      getKey={(item) => item._key}
      getLabel={(item) => item.en || 'highlight'}
      renderItem={(item) => (
        <LocaleField
          value={{ en: item.en, es: item.es, pt: item.pt }}
          onValueChange={(locale, text) => update(item._key, { [locale]: text })}
        />
      )}
      onChange={onChange}
      emptyText="No highlights yet"
      footer={
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => onChange([...value, { _key: crypto.randomUUID(), en: '', es: '', pt: '' }])}
        >
          Add highlight
        </Button>
      }
    />
  );
}
