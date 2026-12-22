import { FormField, LocaleField } from '@mfranceschit/ui';
import { type Control, Controller, type FieldValues, type Path } from 'react-hook-form';
import { z } from 'zod';

export const taglineFormSchema = z.object({ en: z.string(), es: z.string(), pt: z.string() });

export type TaglineValue = z.infer<typeof taglineFormSchema>;

export function toTaglineValue(tagline?: Partial<TaglineValue> | null): TaglineValue {
  return { en: tagline?.en ?? '', es: tagline?.es ?? '', pt: tagline?.pt ?? '' };
}

export function TaglineField<T extends FieldValues & { tagline: TaglineValue }>({
  control,
}: {
  control: Control<T>;
}) {
  return (
    <FormField label="Tagline" hint="One line shown on the portfolio">
      <Controller
        control={control}
        name={'tagline' as Path<T>}
        render={({ field }) => (
          <LocaleField
            value={field.value}
            onValueChange={(locale, text) => field.onChange({ ...field.value, [locale]: text })}
          />
        )}
      />
    </FormField>
  );
}
