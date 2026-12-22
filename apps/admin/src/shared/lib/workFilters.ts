import { z } from 'zod';
import { toPublishedId } from '@/shared/lib/ids';
import type { WorkRelations } from '@/shared/lib/workRelations';
import { projectKindSchema } from '@/shared/schemas';
import type { DocumentStatus, Experience, Product, Project, WeakReference } from '@/shared/types';

export const UNASSIGNED = '__unassigned';

const statusFilterSchema = z
  .enum(['all', 'published', 'draft', 'unpublished-changes'])
  .catch('all');
const querySchema = z.string().catch('');

export const projectListSearchSchema = z.object({
  q: querySchema,
  kinds: z.array(projectKindSchema).catch([]),
  product: z.string().catch(''),
  status: statusFilterSchema,
  sort: z.enum(['name', 'updated']).catch('name'),
});
export type ProjectListSearch = z.infer<typeof projectListSearchSchema>;

export const productListSearchSchema = z.object({
  q: querySchema,
  experience: z.string().catch(''),
  status: statusFilterSchema,
  sort: z.enum(['story', 'name']).catch('story'),
});
export type ProductListSearch = z.infer<typeof productListSearchSchema>;

export const experienceListSearchSchema = z.object({
  q: querySchema,
  status: statusFilterSchema,
  sort: z.enum(['start', 'company']).catch('start'),
});
export type ExperienceListSearch = z.infer<typeof experienceListSearchSchema>;

type Statused = { _status: DocumentStatus };

export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function matches(query: string, fields: Array<string | undefined>): boolean {
  const needle = normalizeSearch(query);
  if (!needle) return true;
  return fields.some((field) => field !== undefined && normalizeSearch(field).includes(needle));
}

function matchesStatus(row: Statused, status: ProjectListSearch['status']): boolean {
  return status === 'all' || row._status === status;
}

function matchesOwner(owner: { id: string } | undefined, filter: string): boolean {
  if (!filter) return true;
  if (filter === UNASSIGNED) return !owner;
  return owner?.id === filter;
}

const byText = (a: string, b: string) => a.localeCompare(b);

type ProjectRow = Pick<Project, '_id' | 'name' | 'technologies' | 'kinds'> &
  Statused & { _updatedAt?: string };

export function filterProjects<T extends ProjectRow>(
  rows: T[],
  search: ProjectListSearch,
  relations: WorkRelations,
): T[] {
  const result = rows.filter((row) => {
    const owner = relations.productByProject.get(toPublishedId(row._id));
    const kinds = row.kinds ?? [];
    return (
      matches(search.q, [row.name, ...(row.technologies ?? [])]) &&
      (search.kinds.length === 0 || search.kinds.some((kind) => kinds.includes(kind))) &&
      matchesOwner(owner, search.product) &&
      matchesStatus(row, search.status)
    );
  });
  if (search.sort === 'updated') {
    return result.sort((a, b) => byText(b._updatedAt ?? '', a._updatedAt ?? ''));
  }
  return result.sort((a, b) => byText(a.name, b.name));
}

type ProductRow = Pick<Product, '_id' | 'name' | 'client'> & Statused;
type ExperienceOrder = Pick<Experience, '_id' | 'company'> & { products?: WeakReference[] };

export function filterProducts<T extends ProductRow>(
  rows: T[],
  search: ProductListSearch,
  relations: WorkRelations,
  experiences: ExperienceOrder[],
): T[] {
  const result = rows.filter((row) => {
    const owner = relations.experienceByProduct.get(toPublishedId(row._id));
    return (
      matches(search.q, [row.name, row.client]) &&
      matchesOwner(owner, search.experience) &&
      matchesStatus(row, search.status)
    );
  });
  if (search.sort === 'name') {
    return result.sort((a, b) => byText(a.name, b.name));
  }

  const storyIndex = new Map<string, { company: string; index: number }>();
  for (const experience of experiences) {
    (experience.products ?? []).forEach((link, index) => {
      storyIndex.set(link._ref, { company: experience.company, index });
    });
  }
  return result.sort((a, b) => {
    const pa = storyIndex.get(toPublishedId(a._id));
    const pb = storyIndex.get(toPublishedId(b._id));
    if (!pa || !pb) return pa ? -1 : pb ? 1 : byText(a.name, b.name);
    return byText(pa.company, pb.company) || pa.index - pb.index;
  });
}

type ExperienceRow = Pick<Experience, '_id' | 'company' | 'role' | 'startDate'> & Statused;

export function filterExperiences<T extends ExperienceRow>(
  rows: T[],
  search: ExperienceListSearch,
): T[] {
  const result = rows.filter(
    (row) => matches(search.q, [row.company, row.role?.en]) && matchesStatus(row, search.status),
  );
  if (search.sort === 'company') {
    return result.sort((a, b) => byText(a.company, b.company));
  }
  return result.sort((a, b) => byText(b.startDate ?? '', a.startDate ?? ''));
}
