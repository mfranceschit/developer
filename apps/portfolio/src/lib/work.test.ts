import { describe, expect, it } from 'vitest';

import {
  findProduct,
  findProjectContext,
  formatPeriod,
  hasProductPage,
  kindCounts,
  matchesKind,
  productThumbnail,
  pruneWork,
  requireWork,
  stackPreview,
  type WorkProduct,
  type WorkProject,
} from './work';

const proj = (slug: string, extra: Partial<WorkProject> = {}): WorkProject => ({
  _id: slug,
  name: slug,
  slug,
  technologies: [],
  kinds: ['code'],
  ...extra,
});
const prod = (slug: string, projects: Array<WorkProject | null> | null, extra = {}) => ({
  _id: slug,
  name: slug,
  slug,
  summary: [],
  projects,
  ...extra,
});
const exp = (company: string, products: unknown) => ({
  _id: company,
  company,
  role: 'Dev',
  startDate: '2023-07-01',
  summary: [],
  products,
});

describe('pruneWork', () => {
  it('drops draft products and projects, then empty products and experiences', () => {
    const result = pruneWork([
      exp('SAGA', [prod('cyber', [proj('cyber-web'), null]), null, prod('empty', [null])]),
      exp('Ghost', [null]),
    ] as never);
    expect(result.map((e) => e.company)).toEqual(['SAGA']);
    expect(result[0].products.map((p) => p.slug)).toEqual(['cyber']);
    expect(result[0].products[0].projects.map((p) => p.slug)).toEqual(['cyber-web']);
  });

  it('treats null product and project lists as empty', () => {
    expect(pruneWork([exp('A', null), exp('B', [prod('x', null)])] as never)).toEqual([]);
  });

  it('turns empty taglines into missing ones', () => {
    const [experience] = pruneWork([
      exp('A', [prod('x', [proj('y', { tagline: '' })], { tagline: '' })]),
    ] as never);
    expect(experience.products[0].tagline).toBeUndefined();
    expect(experience.products[0].projects[0].tagline).toBeUndefined();
  });
});

describe('stackPreview', () => {
  it('previews the first four technologies and counts the rest', () => {
    expect(stackPreview(['A', 'B', 'C', 'D', 'E', 'F'])).toBe('A · B · C · D +2');
    expect(stackPreview(['A', 'B'])).toBe('A · B');
  });
});

describe('formatPeriod', () => {
  it('formats a period with a present label', () => {
    expect(formatPeriod('2023-07-01', '2025-12-31', 'en', 'Present')).toBe('Jul 2023 – Dec 2025');
    expect(formatPeriod('2026-01-01', undefined, 'en', 'Present')).toBe('Jan 2026 – Present');
    expect(formatPeriod('2026-01-01', '', 'es', 'Actualidad')).toMatch(/2026 – Actualidad$/);
  });
});

describe('hasProductPage', () => {
  it('gives a product page only to products with two or more projects', () => {
    expect(hasProductPage(prod('a', [proj('x')]) as WorkProduct)).toBe(false);
    expect(hasProductPage(prod('b', [proj('x'), proj('y')]) as WorkProduct)).toBe(true);
  });
});

describe('productThumbnail', () => {
  it('falls back to the first project image that exists', () => {
    const projects = [proj('x'), proj('y', { image: 'y.png' })];
    expect(productThumbnail(prod('a', projects, { image: 'a.png' }) as WorkProduct)).toBe('a.png');
    expect(productThumbnail(prod('a', projects) as WorkProduct)).toBe('y.png');
    expect(productThumbnail(prod('a', [proj('x')]) as WorkProduct)).toBeUndefined();
  });
});

describe('kindCounts', () => {
  it('counts kinds in the fixed order, skipping kinds with no projects', () => {
    expect(
      kindCounts([proj('a', { kinds: ['infrastructure', 'code'] }), proj('b', { kinds: ['code'] })]),
    ).toEqual([
      { kind: 'code', count: 2 },
      { kind: 'infrastructure', count: 1 },
    ]);
  });
});

describe('findProjectContext', () => {
  it('finds a project with its product, position and neighbours', () => {
    const work = pruneWork([exp('SAGA', [prod('cyber', [proj('app'), proj('core'), proj('web')])])] as never);
    const ctx = findProjectContext(work, 'core');
    expect(ctx?.product.slug).toBe('cyber');
    expect(ctx?.index).toBe(1);
    expect([ctx?.previous?.slug, ctx?.next?.slug]).toEqual(['app', 'web']);
    expect(findProjectContext(work, 'app')?.previous).toBeUndefined();
    expect(findProjectContext(work, 'nowhere')).toBeUndefined();
  });
});

describe('findProduct', () => {
  it('finds a product by slug', () => {
    const work = pruneWork([exp('SAGA', [prod('cyber', [proj('app')])])] as never);
    expect(findProduct(work, 'cyber')?.experience.company).toBe('SAGA');
    expect(findProduct(work, 'nope')).toBeUndefined();
  });
});

describe('matchesKind', () => {
  it('matches every kind for all', () => {
    expect(matchesKind(['code'], 'all')).toBe(true);
    expect(matchesKind(['code'], 'data')).toBe(false);
  });
});

describe('requireWork', () => {
  it('refuses to build an empty projects index', () => {
    expect(() => requireWork([])).toThrow(/No published work/);
  });

  it('returns the work when there is some', () => {
    const work = pruneWork([exp('SAGA', [prod('cyber', [proj('app')])])] as never);
    expect(requireWork(work)).toBe(work);
  });
});
