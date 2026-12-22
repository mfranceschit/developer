import { toPublishedId } from '@/shared/lib/ids';
import type { Experience, Product, WeakReference } from '@/shared/types';

export type ProductOwner = { id: string; name: string };
export type ExperienceOwner = { id: string; company: string; role: string };

export type WorkRelations = {
  productByProject: Map<string, ProductOwner>;
  experienceByProduct: Map<string, ExperienceOwner>;
};

type ProductLinks = Pick<Product, '_id' | 'name'> & { projects?: WeakReference[] };
type ExperienceLinks = Pick<Experience, '_id' | 'company' | 'role'> & {
  products?: WeakReference[];
};

export function toWeakRef(id: string): WeakReference {
  return { _type: 'reference', _ref: toPublishedId(id), _weak: true, _key: crypto.randomUUID() };
}

export function buildWorkRelations(
  products: ProductLinks[],
  experiences: ExperienceLinks[],
): WorkRelations {
  const productByProject = new Map<string, ProductOwner>();
  for (const product of products) {
    const owner = { id: toPublishedId(product._id), name: product.name };
    for (const link of product.projects ?? []) {
      productByProject.set(link._ref, owner);
    }
  }

  const experienceByProduct = new Map<string, ExperienceOwner>();
  for (const experience of experiences) {
    const owner = {
      id: toPublishedId(experience._id),
      company: experience.company,
      role: experience.role?.en ?? '',
    };
    for (const link of experience.products ?? []) {
      experienceByProduct.set(link._ref, owner);
    }
  }

  return { productByProject, experienceByProduct };
}

export function availableChildren<T extends { _id: string }>(
  candidates: T[],
  owners: Map<string, { id: string }>,
  ownerId: string | undefined,
  currentRefs: WeakReference[],
): T[] {
  const listed = new Set(currentRefs.map((link) => link._ref));
  return candidates.filter((candidate) => {
    const id = toPublishedId(candidate._id);
    if (listed.has(id)) return false;
    const owner = owners.get(id);
    return !owner || owner.id === ownerId;
  });
}

export function countExisting(links: WeakReference[] | undefined, existingIds: Set<string>): number {
  return (links ?? []).filter((link) => existingIds.has(link._ref)).length;
}
