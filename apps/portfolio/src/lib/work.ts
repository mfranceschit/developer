import type { SanityBlock } from '@/lib/sanity';

export const KIND_ORDER = [
  'code',
  'infrastructure',
  'data',
  'documentation',
  'process',
  'teaching',
] as const;

export const ALL_KINDS = 'all';

export type WorkProject = {
  _id: string;
  name: string;
  slug: string;
  tagline?: string;
  technologies: string[];
  kinds: string[];
  image?: string;
};

export type WorkProduct = {
  _id: string;
  name: string;
  slug: string;
  client?: string;
  url?: string;
  tagline?: string;
  summary: SanityBlock[];
  image?: string;
  projects: WorkProject[];
};

export type WorkExperience = {
  _id: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  summary: SanityBlock[];
  products: WorkProduct[];
};

type RawProduct = Omit<WorkProduct, 'projects'> & { projects: Array<WorkProject | null> | null };
export type RawExperience = Omit<WorkExperience, 'products'> & {
  products: Array<RawProduct | null> | null;
};

const orUndefined = (text?: string | null) => (text ? text : undefined);

export function pruneWork(raw: RawExperience[]): WorkExperience[] {
  return raw
    .map((experience) => ({
      ...experience,
      products: (experience.products ?? [])
        .filter((product): product is RawProduct => product !== null)
        .map((product) => ({
          ...product,
          tagline: orUndefined(product.tagline),
          projects: (product.projects ?? [])
            .filter((project): project is WorkProject => project !== null)
            .map((project) => ({ ...project, tagline: orUndefined(project.tagline) })),
        }))
        .filter((product) => product.projects.length > 0),
    }))
    .filter((experience) => experience.products.length > 0);
}

export function stackPreview(technologies: string[], max = 4): string {
  const shown = technologies.slice(0, max).join(' · ');
  const rest = technologies.length - max;
  return rest > 0 ? `${shown} +${rest}` : shown;
}

export function formatPeriod(
  startDate: string,
  endDate: string | undefined,
  locale: string,
  presentLabel: string,
): string {
  const format = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const end = endDate ? format.format(new Date(endDate)) : presentLabel;
  return `${format.format(new Date(startDate))} – ${end}`;
}

export function hasProductPage(product: WorkProduct): boolean {
  return product.projects.length >= 2;
}

export function productThumbnail(product: WorkProduct): string | undefined {
  return product.image ?? product.projects.find((project) => project.image)?.image;
}

export function kindCounts(projects: WorkProject[]): Array<{ kind: string; count: number }> {
  return KIND_ORDER.map((kind) => ({
    kind,
    count: projects.filter((project) => project.kinds.includes(kind)).length,
  })).filter((entry) => entry.count > 0);
}

export function findProduct(
  work: WorkExperience[],
  slug: string,
): { experience: WorkExperience; product: WorkProduct } | undefined {
  for (const experience of work) {
    const product = experience.products.find((p) => p.slug === slug);
    if (product) return { experience, product };
  }
  return undefined;
}

export type ProjectContext = {
  experience: WorkExperience;
  product: WorkProduct;
  index: number;
  previous?: WorkProject;
  next?: WorkProject;
};

export function findProjectContext(
  work: WorkExperience[],
  slug: string,
): ProjectContext | undefined {
  for (const experience of work) {
    for (const product of experience.products) {
      const index = product.projects.findIndex((p) => p.slug === slug);
      if (index >= 0) {
        return {
          experience,
          product,
          index,
          previous: product.projects[index - 1],
          next: product.projects[index + 1],
        };
      }
    }
  }
  return undefined;
}

export function matchesKind(kinds: string[], kind: string): boolean {
  return kind === ALL_KINDS || kinds.includes(kind);
}

// An empty index would ship a blank /projects/ page; fail the build instead (spec anti-goal).
export function requireWork(work: WorkExperience[]): WorkExperience[] {
  if (work.length === 0) {
    throw new Error('No published work: refusing to build an empty projects index');
  }
  return work;
}
