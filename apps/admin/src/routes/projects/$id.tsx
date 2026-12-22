import {
  Button,
  Card,
  Checkbox,
  FormField,
  ImageUploader,
  Input,
} from '@mfranceschit/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import {
  useCreateDraft,
  useDiscard,
  useDocument,
  usePatchDraft,
  usePublish,
} from '@/features/content/queries';
import { KindsField } from '@/features/work/KindsField';
import { LocaleRichTextCard, type PortableTextValue } from '@/features/work/LocaleRichTextCard';
import { TaglineField, taglineFormSchema, toTaglineValue } from '@/features/work/TaglineField';
import { useWorkRelations } from '@/features/work/useWorkRelations';
import { uploadImageAssetFn } from '@/server/functions/upload';
import { toPublishedId } from '@/shared/lib/ids';
import { sanityImageUrl } from '@/shared/lib/sanityImage';
import { projectKindSchema } from '@/shared/schemas';
import type { DocumentStatus, Project } from '@/shared/types';
import { EditorLayout } from '@/widgets/EditorLayout/EditorLayout';
import { PartOfLine } from '@/widgets/PartOfLine/PartOfLine';
import { PublishingCard } from '@/widgets/PublishingCard/PublishingCard';

export const Route = createFileRoute('/projects/$id')({
  component: ProjectEditPage,
});

// Form-level shape, distinct from `projectSchema` (shared/schemas.ts): `projectSchema`
// validates the Sanity document (including `_id`/`_type`), this validates what the user
// typed into the flat form fields before it's assembled into a document patch.
const formSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    slug: z.string().min(1, 'Slug is required'),
    url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    repository: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    privateRepository: z.boolean(),
    technologies: z.string(),
    kinds: z.array(projectKindSchema),
    tagline: taglineFormSchema,
    descriptionEn: z.custom<PortableTextValue>(),
    descriptionEs: z.custom<PortableTextValue>(),
    descriptionPt: z.custom<PortableTextValue>(),
    imageAlt: z.string(),
  })
  .refine((values) => values.privateRepository || Boolean(values.repository), {
    path: ['repository'],
    message: 'A public repository needs a URL',
  });

type ProjectFormValues = z.infer<typeof formSchema>;

function toFormValues(project?: Project | null): ProjectFormValues {
  return {
    name: project?.name ?? '',
    slug: project?.slug?.current ?? '',
    url: project?.url ?? '',
    repository: project?.repository ?? '',
    privateRepository: project?.privateRepository ?? false,
    technologies: project?.technologies?.join(', ') ?? '',
    kinds: project?.kinds ?? [],
    tagline: toTaglineValue(project?.tagline),
    descriptionEn: (project?.description?.en as PortableTextValue | undefined) ?? [],
    descriptionEs: (project?.description?.es as PortableTextValue | undefined) ?? [],
    descriptionPt: (project?.description?.pt as PortableTextValue | undefined) ?? [],
    imageAlt: project?.image?.alt ?? '',
  };
}

function ProjectEditPage() {
  const { id } = Route.useParams();
  const { toaster } = Route.useRouteContext();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const { data: project } = useDocument<Project & { _status: DocumentStatus }>(
    'project',
    isNew ? '' : id,
  );
  const createDraft = useCreateDraft<Project>('project');
  const patchDraft = usePatchDraft<Project>();
  const publish = usePublish();
  const discard = useDiscard();
  const { relations } = useWorkRelations();
  const product = isNew ? undefined : relations.productByProject.get(toPublishedId(id));
  const experience = product && relations.experienceByProduct.get(product.id);
  const [uploadedAsset, setUploadedAsset] = useState<Project['image']['asset'] | undefined>(
    undefined,
  );

  const {
    control,
    register,
    handleSubmit,
    formState: { isDirty, errors },
  } = useForm<ProjectFormValues>({
    values: toFormValues(project),
    resolver: zodResolver(formSchema),
  });

  const privateRepository = useWatch({ control, name: 'privateRepository' });
  const saving = createDraft.isPending || patchDraft.isPending;

  async function onSubmit(values: ProjectFormValues) {
    const doc = {
      name: values.name,
      slug: { _type: 'slug' as const, current: values.slug },
      url: values.url,
      repository: values.privateRepository ? '' : (values.repository ?? ''),
      privateRepository: values.privateRepository,
      technologies: values.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      kinds: values.kinds,
      tagline: values.tagline,
      description: {
        en: values.descriptionEn,
        es: values.descriptionEs,
        pt: values.descriptionPt,
      },
      image: {
        _type: 'image' as const,
        asset: uploadedAsset ?? project?.image?.asset ?? { _ref: '', _type: 'reference' as const },
        alt: values.imageAlt,
      },
    };

    if (isNew) {
      const created = await createDraft.mutateAsync(doc);
      navigate({ to: '/projects/$id', params: { id: created._id } });
    } else {
      await patchDraft.mutateAsync({ id, patch: doc });
    }
  }

  async function handleUpload(file: File): Promise<string> {
    const formData = new FormData();
    formData.set('file', file);
    const asset = await uploadImageAssetFn({ data: formData });
    setUploadedAsset(asset);
    return sanityImageUrl(asset._ref);
  }

  return (
    <EditorLayout
      header={{
        eyebrow: 'Work · Project',
        title: isNew ? 'New project' : (project?.name ?? 'Project'),
        backLink: { label: 'Projects', onClick: () => navigate({ to: '/projects' }) },
      }}
      aside={
        isNew ? null : (
          <PublishingCard
            status={project?._status ?? 'draft'}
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
              parts={product ? [product.name, experience?.company ?? ''] : null}
              emptyText="Unassigned"
            />
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Name" required error={errors.name?.message}>
              <Input {...register('name')} />
            </FormField>
            <FormField label="Slug" required error={errors.slug?.message}>
              <Input {...register('slug')} />
            </FormField>
            <FormField label="URL" error={errors.url?.message}>
              <Input {...register('url')} />
            </FormField>
            <FormField
              label="Repository"
              required={!privateRepository}
              error={privateRepository ? undefined : errors.repository?.message}
            >
              <Input {...register('repository')} disabled={privateRepository} />
            </FormField>
          </div>
          <Controller
            control={control}
            name="privateRepository"
            render={({ field }) => (
              <Checkbox
                label="Private repository"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <TaglineField control={control} />
          <FormField
            label="Technologies & tools"
            hint="Comma-separated"
            error={errors.technologies?.message}
          >
            <Input {...register('technologies')} />
          </FormField>
          <FormField label="Kinds">
            <Controller
              control={control}
              name="kinds"
              render={({ field }) => <KindsField value={field.value} onChange={field.onChange} />}
            />
          </FormField>
        </Card>

        <Card padding="24px" className="flex flex-col gap-4">
          <h2 className="font-sans text-base font-semibold text-[var(--text-strong)]">Media</h2>
          <FormField label="Image">
            <Controller
              control={control}
              name="imageAlt"
              render={({ field }) => (
                <ImageUploader
                  imageUrl={
                    project?.image?.asset._ref ? sanityImageUrl(project.image.asset._ref) : undefined
                  }
                  alt={field.value}
                  onAltChange={field.onChange}
                  onUpload={handleUpload}
                />
              )}
            />
          </FormField>
        </Card>

        <LocaleRichTextCard
          title="Description"
          control={control}
          names={{ en: 'descriptionEn', es: 'descriptionEs', pt: 'descriptionPt' }}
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
