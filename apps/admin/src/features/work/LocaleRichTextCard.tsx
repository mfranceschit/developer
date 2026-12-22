import { Card, RichTextEditor, type RichTextEditorProps, SegmentedControl } from '@mfranceschit/ui';
import { type ReactNode, useState } from 'react';
import { type Control, Controller, type FieldValues, type Path } from 'react-hook-form';

// `RichTextEditor` value type, re-derived from its exported props because `@portabletext/editor`
// is not a direct dependency of this app.
export type PortableTextValue = RichTextEditorProps['value'];

type Locale = 'en' | 'es' | 'pt';

const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'es', label: 'ES' },
  { value: 'pt', label: 'PT' },
];

export function LocaleRichTextCard<T extends FieldValues>({
  title,
  control,
  names,
  children,
}: {
  title: string;
  control: Control<T>;
  names: Record<Locale, Path<T>>;
  children?: ReactNode;
}) {
  const [locale, setLocale] = useState<Locale>('en');

  return (
    <Card padding="24px" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-base font-semibold text-[var(--text-strong)]">{title}</h2>
        <SegmentedControl
          size="sm"
          aria-label={`${title} locale`}
          value={locale}
          onValueChange={setLocale}
          options={LOCALE_OPTIONS}
        />
      </div>
      <Controller
        key={locale}
        control={control}
        name={names[locale]}
        render={({ field }) => (
          <RichTextEditor
            value={field.value as PortableTextValue}
            onValueChange={field.onChange}
          />
        )}
      />
      {children}
    </Card>
  );
}
