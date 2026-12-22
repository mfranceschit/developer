import { describe, expect, it } from 'vitest';
import type { WeakReference } from '@/shared/types';
import {
  filterExperiences,
  filterProducts,
  filterProjects,
  normalizeSearch,
  projectListSearchSchema,
  UNASSIGNED,
} from './workFilters';
import { buildWorkRelations } from './workRelations';

const ref = (id: string): WeakReference => ({ _type: 'reference', _ref: id, _weak: true, _key: id });
const role = (en: string) => ({ en, es: '', pt: '' });
const content = { en: [], es: [], pt: [] };

function project(id: string, name: string, extra: Record<string, unknown> = {}) {
  return {
    _id: id,
    _type: 'project' as const,
    _status: 'published' as const,
    name,
    slug: { _type: 'slug' as const, current: id },
    image: { _type: 'image' as const, asset: { _ref: 'img', _type: 'reference' as const }, alt: '' },
    url: 'https://example.com',
    repository: '',
    description: content,
    technologies: [] as string[],
    ...extra,
  };
}

const experiences = [
  { _id: 'expA', company: 'DevAccelerator', role: role('Fractional CTO'), products: [ref('prod2'), ref('prod1')] },
  { _id: 'expB', company: 'AutoCloud', role: role('Engineer'), products: [ref('prod3')] },
];
const productLinks = [
  { _id: 'prod1', name: 'Engineering practice', projects: [ref('p2')] },
  { _id: 'prod2', name: 'Client Portal', projects: [ref('p1')] },
  { _id: 'prod3', name: 'CloudGraph', projects: [] },
];
const relations = buildWorkRelations(productLinks, experiences);
const base = projectListSearchSchema.parse({});

const projects = [
  project('p1', 'Backend', { technologies: ['FastAPI'], kinds: ['code', 'infrastructure'], _updatedAt: '2026-01-01' }),
  project('p2', 'Engineering Foundations', { kinds: ['process'], _updatedAt: '2026-03-01' }),
  project('p3', 'EnergyBillKill', { _updatedAt: '2026-02-01' }),
];

describe('normalizeSearch', () => {
  it('lowercases, trims and strips accents', () => {
    expect(normalizeSearch(' Ingeniería ')).toBe('ingenieria');
  });
});

describe('filterProjects', () => {
  it('matches the name case-insensitively', () => {
    expect(filterProjects(projects, { ...base, q: 'energy' }, relations).map((p) => p._id)).toEqual(['p3']);
  });

  it('matches a technology', () => {
    expect(filterProjects(projects, { ...base, q: 'fastapi' }, relations).map((p) => p._id)).toEqual(['p1']);
  });

  it('keeps rows with any selected kind and skips rows without kinds', () => {
    const result = filterProjects(projects, { ...base, kinds: ['infrastructure', 'process'] }, relations);
    expect(result.map((p) => p._id)).toEqual(['p1', 'p2']);
  });

  it('filters unassigned projects', () => {
    expect(filterProjects(projects, { ...base, product: UNASSIGNED }, relations).map((p) => p._id)).toEqual(['p3']);
  });

  it('filters by product', () => {
    expect(filterProjects(projects, { ...base, product: 'prod1' }, relations).map((p) => p._id)).toEqual(['p2']);
  });

  it('sorts by most recently updated', () => {
    expect(filterProjects(projects, { ...base, sort: 'updated' }, relations).map((p) => p._id)).toEqual(['p2', 'p3', 'p1']);
  });

  it('filters by status', () => {
    const rows = [...projects, project('p4', 'Draft one', { _status: 'draft' })];
    expect(filterProjects(rows, { ...base, status: 'draft' }, relations).map((p) => p._id)).toEqual(['p4']);
  });
});

describe('filterProducts', () => {
  const rows = [
    ...productLinks.map((p) => ({ ...p, _type: 'product' as const, _status: 'published' as const, slug: { _type: 'slug' as const, current: p._id }, summary: content })),
    { _id: 'prod4', _type: 'product' as const, _status: 'draft' as const, name: 'Orphan', client: 'Smart Levels Media', slug: { _type: 'slug' as const, current: 'o' }, summary: content, projects: [] },
  ];

  it('sorts by experience then story order, unowned last', () => {
    const result = filterProducts(rows, { q: '', experience: '', status: 'all', sort: 'story' }, relations, experiences);
    expect(result.map((p) => p._id)).toEqual(['prod3', 'prod2', 'prod1', 'prod4']);
  });

  it('matches the client', () => {
    const result = filterProducts(rows, { q: 'smart', experience: '', status: 'all', sort: 'story' }, relations, experiences);
    expect(result.map((p) => p._id)).toEqual(['prod4']);
  });

  it('filters products not in an experience', () => {
    const result = filterProducts(rows, { q: '', experience: UNASSIGNED, status: 'all', sort: 'name' }, relations, experiences);
    expect(result.map((p) => p._id)).toEqual(['prod4']);
  });
});

describe('filterExperiences', () => {
  const rows = [
    { _id: 'e1', company: 'Old Co', role: role('Developer'), startDate: '2024-01-01', _status: 'published' as const },
    { _id: 'e2', company: 'DevAccelerator', role: role('Fractional CTO'), startDate: '2026-05-01', _status: 'published' as const },
  ];

  it('puts the newest start date first by default', () => {
    expect(filterExperiences(rows, { q: '', status: 'all', sort: 'start' }).map((e) => e._id)).toEqual(['e2', 'e1']);
  });

  it('matches the role', () => {
    expect(filterExperiences(rows, { q: 'cto', status: 'all', sort: 'start' }).map((e) => e._id)).toEqual(['e2']);
  });
});

describe('projectListSearchSchema', () => {
  it('falls back to defaults on invalid params', () => {
    const parsed = projectListSearchSchema.parse({ kinds: 'nonsense', sort: 'x' });
    expect(parsed.kinds).toEqual([]);
    expect(parsed.sort).toBe('name');
  });
});
