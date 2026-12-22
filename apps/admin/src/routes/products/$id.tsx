import { Button, Card, FormField, ImageUploader, Input } from '@mfranceschit/ui';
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
import { LocaleRichTextCard, type PortableTextValue } from '@/features/work/LocaleRichTextCard';
import { TaglineField, taglineFormSchema, toTaglineValue } from '@/features/work/TaglineField';
import { useWorkRelations } from '@/features/work/useWorkRelations';
import { uploadImageAssetFn } from '@/server/functions/upload';
import { toPublishedId } from '@/shared/lib/ids';
import { sanityImageUrl } from '@/shared/lib/sanityImage';
import { availableChildren } from '@/shared/lib/workRelations';
import { weakReferenceSchema } from '@/shared/schemas';
import type { DocumentStatus, Product, SanityImage } from '@/shared/types';
import { EditorLayout } from '@/widgets/EditorLayout/EditorLayout';
import { PartOfLine } from '@/widgets/PartOfLine/PartOfLine';
import { PublishingCard } from '@/widgets/PublishingCard/PublishingCard';
import { RefListField } from '@/widgets/RefListField/RefListField';

export const Route = createFileRoute('/products/$id')({
  component: ProductEditPage,
});

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
  client: z.string(),
  url: z.string().url('Must be a valid URL').or(z.literal('')),
    tagline: taglineFormSchema,
  imageAlt: z.string(),
  summaryEn: z.custom<PortableTextValue>(),
  summaryEs: z.custom<PortableTextValue>(),
  summaryPt: z.custom<PortableTextValue>(),
  projects: z.array(weakReferenceSchema),
});

type ProductFormValues = z.infer<typeof formSchema>;

function toFormValues(product?: Product | null): ProductFormValues {
  return {
    name: product?.name ?? '',
    slug: product?.slug?.current ?? '',
    client: product?.client ?? '',
    url: product?.url ?? '',
    tagline: toTaglineValue(product?.tagline),
    imageAlt: product?.image?.alt ?? '',
    summaryEn: (product?.summary?.en as PortableTextValue | undefined) ?? [],
    summaryEs: (product?.summary?.es as PortableTextValue | undefined) ?? [],
    summaryPt: (product?.summary?.pt as PortableTextValue | undefined) ?? [],
    projects: product?.projects ?? [],
  };
}

function ProductEditPage() {
  const { id } = Route.useParams();
  const { toaster } = Route.useRouteContext();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const { data: product } = useDocument<Product & { _status: DocumentStatus }>(
    'product',
    isNew ? '' : id,
  );
  const createDraft = useCreateDraft<Product>('product');
  const patchDraft = usePatchDraft<Product>();
  const publish = usePublish();
  const discard = useDiscard();
  const { relations, projects, isLoading: relationsLoading } = useWorkRelations();
  const ownerId = isNew ? undefined : toPublishedId(id);
  const experience = ownerId ? relations.experienceByProduct.get(ownerId) : undefined;
  const [uploadedAsset, setUploadedAsset] = useState<SanityImage['asset'] | undefined>();

  const {
    control,
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<ProductFormValues>({
    values: toFormValues(product),
    resolver: zodResolver(formSchema),
  });

  const saving = createDraft.isPending || patchDraft.isPending;
  const asset = uploadedAsset ?? product?.image?.asset;

  async function onSubmit(values: ProductFormValues) {
    const doc = {
      name: values.name,
      slug: { _type: 'slug' as const, current: values.slug },
      client: values.client,
      url: values.url,
      tagline: values.tagline,
      summary: { en: values.summaryEn, es: values.summaryEs, pt: values.summaryPt },
      projects: values.projects,
      ...(asset?._ref ? { image: { _type: 'image' as const, asset, alt: values.imageAlt } } : {}),
    };

    if (isNew) {
      const created = await createDraft.mutateAsync(doc);
      navigate({ to: '/products/$id', params: { id: created._id } });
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

  return (
    <EditorLayout
      header={{
        eyebrow: 'Work · Product',
        title: isNew ? 'New product' : (product?.name ?? 'Product'),
        backLink: { label: 'Products', onClick: () => navigate({ to: '/products' }) },
      }}
      aside={
        isNew ? null : (
          <PublishingCard
            status={product?._status ?? 'draft'}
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
          <h2 className="font-sans text-base font-semibold text-[var(--text-strong)]">Details</h2>
          {!isNew && (
            <PartOfLine
              parts={experience ? [experience.company, experience.role] : null}
              emptyText="Not in an experience"
            />
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Name" required error={errors.name?.message}>
              <Input {...register('name')} />
            </FormField>
            <FormField label="Slug" required error={errors.slug?.message}>
              <Input {...register('slug')} />
            </FormField>
            <FormField label="Client" hint="Who it was built for, if not the employer">
              <Input {...register('client')} />
            </FormField>
            <FormField label="URL" error={errors.url?.message}>
              <Input {...register('url')} />
            </FormField>
          </div>
          <TaglineField control={control} />
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className="font-sans text-base font-semibold text-[var(--text-strong)]">Projects</h2>
          <Controller
            control={control}
            name="projects"
            render={({ field }) => (
              <RefListField
                value={field.value}
                onChange={field.onChange}
                candidates={availableChildren(
                  projects,
                  relations.productByProject,
                  ownerId,
                  field.value,
                )}
                all={projects}
                getLabel={(project) => project.name}
                addPlaceholder="Add a project"
                loading={relationsLoading}
              />
            )}
          />
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className="font-sans text-base font-semibold text-[var(--text-strong)]">Media</h2>
          <FormField label="Image">
            <Controller
              control={control}
              name="imageAlt"
              render={({ field }) => (
                <ImageUploader
                  imageUrl={product?.image?.asset._ref ? sanityImageUrl(product.image.asset._ref) : undefined}
                  alt={field.value}
                  onAltChange={field.onChange}
                  onUpload={handleUpload}
                />
              )}
            />
          </FormField>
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
