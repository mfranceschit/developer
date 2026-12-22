import { Button, Card, DatePicker, FormField, ImageUploader, Input, LocaleField } from '@mfranceschit/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  useCreateDraft,
  useDiscard,
  useDocument,
  usePatchDraft,
  usePublish,
} from '@/features/content/queries';
import { HighlightsField } from '@/features/work/HighlightsField';
import { LocaleRichTextCard, type PortableTextValue } from '@/features/work/LocaleRichTextCard';
import { useWorkRelations } from '@/features/work/useWorkRelations';
import { uploadImageAssetFn } from '@/server/functions/upload';
import { toPublishedId } from '@/shared/lib/ids';
import { sanityImageUrl } from '@/shared/lib/sanityImage';
import { availableChildren } from '@/shared/lib/workRelations';
import { weakReferenceSchema } from '@/shared/schemas';
import type { DocumentStatus, Experience, SanityImage } from '@/shared/types';
import { EditorLayout } from '@/widgets/EditorLayout/EditorLayout';
import { PublishingCard } from '@/widgets/PublishingCard/PublishingCard';
import { RefListField } from '@/widgets/RefListField/RefListField';

export const Route = createFileRoute('/experience/$id')({
  component: ExperienceEditPage,
});

const localeTextSchema = z.object({ en: z.string(), es: z.string(), pt: z.string() });

const formSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  companyUrl: z.string().url('Must be a valid URL').or(z.literal('')),
  role: localeTextSchema.refine((role) => role.en.trim().length > 0, 'Role (EN) is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string(),
  logoAlt: z.string(),
  summaryEn: z.custom<PortableTextValue>(),
  summaryEs: z.custom<PortableTextValue>(),
  summaryPt: z.custom<PortableTextValue>(),
  highlights: z.array(localeTextSchema.extend({ _key: z.string() })),
  products: z.array(weakReferenceSchema),
});

type ExperienceFormValues = z.infer<typeof formSchema>;

function toFormValues(experience?: Experience | null): ExperienceFormValues {
  return {
    company: experience?.company ?? '',
    companyUrl: experience?.companyUrl ?? '',
    role: {
      en: experience?.role?.en ?? '',
      es: experience?.role?.es ?? '',
      pt: experience?.role?.pt ?? '',
    },
    startDate: experience?.startDate ?? '',
    endDate: experience?.endDate ?? '',
    logoAlt: experience?.logo?.alt ?? '',
    summaryEn: (experience?.summary?.en as PortableTextValue | undefined) ?? [],
    summaryEs: (experience?.summary?.es as PortableTextValue | undefined) ?? [],
    summaryPt: (experience?.summary?.pt as PortableTextValue | undefined) ?? [],
    highlights: experience?.highlights ?? [],
    products: experience?.products ?? [],
  };
}

function ExperienceEditPage() {
  const { id } = Route.useParams();
  const { toaster } = Route.useRouteContext();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const { data: experience } = useDocument<Experience & { _status: DocumentStatus }>(
    'experience',
    isNew ? '' : id,
  );
  const createDraft = useCreateDraft<Experience>('experience');
  const patchDraft = usePatchDraft<Experience>();
  const publish = usePublish();
  const discard = useDiscard();
  const { relations, products, isLoading: relationsLoading } = useWorkRelations();
  const ownerId = isNew ? undefined : toPublishedId(id);
  const [uploadedAsset, setUploadedAsset] = useState<SanityImage['asset'] | undefined>();

  const {
    control,
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<ExperienceFormValues>({
    values: toFormValues(experience),
    resolver: zodResolver(formSchema),
  });

  const saving = createDraft.isPending || patchDraft.isPending;
  const asset = uploadedAsset ?? experience?.logo?.asset;

  async function onSubmit(values: ExperienceFormValues) {
    const doc = {
      company: values.company,
      companyUrl: values.companyUrl,
      role: values.role,
      startDate: values.startDate,
      endDate: values.endDate,
      summary: { en: values.summaryEn, es: values.summaryEs, pt: values.summaryPt },
      highlights: values.highlights,
      products: values.products,
      ...(asset?._ref ? { logo: { _type: 'image' as const, asset, alt: values.logoAlt } } : {}),
    };

    if (isNew) {
      const created = await createDraft.mutateAsync(doc);
      navigate({ to: '/experience/$id', params: { id: created._id } });
    } else {
      await patchDraft.mutateAsync({ id, patch: doc });
    }
  }

  async function handleUpload(file: File): Promise<string> {
    const formData = new FormData();
    formData.set('file', file);
    const uploaded = await uploadImageAssetFn({ data: formData });
    setUploadedAsset(uploaded);
    return sanityImageUrl(uploaded._ref);
  }

  const sectionTitle = 'font-sans text-base font-semibold text-[var(--text-strong)]';

  return (
    <EditorLayout
      header={{
        eyebrow: 'Work · Experience',
        title: isNew ? 'New experience' : (experience?.company ?? 'Experience'),
        backLink: { label: 'Experience', onClick: () => navigate({ to: '/experience' }) },
      }}
      aside={
        isNew ? null : (
          <PublishingCard
            status={experience?._status ?? 'draft'}
            dirty={isDirty}
            saving={saving}
            onSave={handleSubmit(onSubmit)}
            onPublish={async () => {
              await publish.mutateAsync({ id });
            }}
            onDiscard={async () => {
              await discard.mutateAsync({ id });
            }}
            toaster={toaster}
          />
        )
      }
    >
      <form className="contents" onSubmit={handleSubmit(onSubmit)}>
        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className={sectionTitle}>Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Company" required error={errors.company?.message}>
              <Input {...register('company')} />
            </FormField>
            <FormField label="Company URL" error={errors.companyUrl?.message}>
              <Input {...register('companyUrl')} />
            </FormField>
            <FormField label="Start date" required error={errors.startDate?.message}>
              <Controller
                control={control}
                name="startDate"
                render={({ field }) => (
                  <DatePicker value={field.value} onValueChange={field.onChange} />
                )}
              />
            </FormField>
            <FormField label="End date" hint="Leave empty if current">
              <Controller
                control={control}
                name="endDate"
                render={({ field }) => (
                  <DatePicker value={field.value} onValueChange={field.onChange} />
                )}
              />
            </FormField>
          </div>
          <FormField label="Role" required error={errors.role?.message}>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <LocaleField
                  value={field.value}
                  onValueChange={(locale, text) => field.onChange({ ...field.value, [locale]: text })}
                />
              )}
            />
          </FormField>
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className={sectionTitle}>Products</h2>
          <Controller
            control={control}
            name="products"
            render={({ field }) => (
              <RefListField
                value={field.value}
                onChange={field.onChange}
                candidates={availableChildren(
                  products,
                  relations.experienceByProduct,
                  ownerId,
                  field.value,
                )}
                all={products}
                getLabel={(product) => product.name}
                addPlaceholder="Add a product"
                loading={relationsLoading}
              />
            )}
          />
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className={sectionTitle}>Highlights</h2>
          <Controller
            control={control}
            name="highlights"
            render={({ field }) => <HighlightsField value={field.value} onChange={field.onChange} />}
          />
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className={sectionTitle}>Logo</h2>
          <Controller
            control={control}
            name="logoAlt"
            render={({ field }) => (
              <ImageUploader
                imageUrl={experience?.logo?.asset._ref ? sanityImageUrl(experience.logo.asset._ref) : undefined}
                alt={field.value}
                onAltChange={field.onChange}
                onUpload={handleUpload}
              />
            )}
          />
        </Card>

        <LocaleRichTextCard
          title="Summary"
          control={control}
          names={{ en: 'summaryEn', es: 'summaryEs', pt: 'summaryPt' }}
        >
          {isNew && (
            <Button type="submit" className="self-start">
              Save draft
            </Button>
          )}
        </LocaleRichTextCard>
      </form>
    </EditorLayout>
  );
}
