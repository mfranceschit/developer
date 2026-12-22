import { useMemo } from 'react';
import { useDocumentList } from '@/features/content/queries';
import { buildWorkRelations, type WorkRelations } from '@/shared/lib/workRelations';
import type { DocumentStatus, Experience, Product, Project } from '@/shared/types';

export type ProjectRow = Project & { _status: DocumentStatus; _updatedAt?: string };
export type ProductRow = Product & { _status: DocumentStatus };
export type ExperienceRow = Experience & { _status: DocumentStatus };

export function useWorkRelations(): {
  relations: WorkRelations;
  projects: ProjectRow[];
  products: ProductRow[];
  experiences: ExperienceRow[];
  isLoading: boolean;
} {
  const projects = useDocumentList<ProjectRow>('project');
  const products = useDocumentList<ProductRow>('product');
  const experiences = useDocumentList<ExperienceRow>('experience');

  const relations = useMemo(
    () => buildWorkRelations(products.data ?? [], experiences.data ?? []),
    [products.data, experiences.data],
  );

  return {
    relations,
    projects: projects.data ?? [],
    products: products.data ?? [],
    experiences: experiences.data ?? [],
    isLoading: projects.isLoading || products.isLoading || experiences.isLoading,
  };
}
