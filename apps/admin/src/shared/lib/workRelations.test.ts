import { describe, expect, it } from 'vitest';
import type { WeakReference } from '@/shared/types';
import { availableChildren, buildWorkRelations, countExisting, toWeakRef } from './workRelations';

const ref = (id: string): WeakReference => ({
  _type: 'reference',
  _ref: id,
  _weak: true,
  _key: `k-${id}`,
});

describe('toWeakRef', () => {
  it('stores the published id of a draft', () => {
    const result = toWeakRef('drafts.abc');
    expect(result).toMatchObject({ _type: 'reference', _ref: 'abc', _weak: true });
    expect(result._key).not.toBe('');
  });
});

describe('buildWorkRelations', () => {
  const experiences = [
    {
      _id: 'exp1',
      company: 'DevAccelerator',
      role: { en: 'Fractional CTO', es: '', pt: '' },
      products: [ref('prod1')],
    },
  ];

  it('maps projects to products and products to experiences from a draft product', () => {
    const products = [{ _id: 'drafts.prod1', name: 'Client Portal', projects: [ref('p1')] }];
    const relations = buildWorkRelations(products, experiences);
    expect(relations.productByProject.get('p1')).toEqual({ id: 'prod1', name: 'Client Portal' });
    expect(relations.experienceByProduct.get('prod1')).toEqual({
      id: 'exp1',
      company: 'DevAccelerator',
      role: 'Fractional CTO',
    });
  });

  it('tolerates missing lists and references to missing projects', () => {
    const products = [
      { _id: 'prod2', name: 'Empty', projects: undefined },
      { _id: 'prod3', name: 'Has missing', projects: [ref('p-missing')] },
    ];
    const legacy = [{ ...experiences[0], products: undefined }];
    const relations = buildWorkRelations(products, legacy);
    expect(relations.productByProject.get('p-missing')).toEqual({ id: 'prod3', name: 'Has missing' });
    expect(relations.experienceByProduct.size).toBe(0);
  });
});

describe('availableChildren', () => {
  it('offers unowned children and those of the current owner, minus ones already listed', () => {
    const candidates = [{ _id: 'p1' }, { _id: 'p2' }, { _id: 'drafts.p3' }, { _id: 'p4' }];
    const owners = new Map([
      ['p1', { id: 'prod2' }],
      ['p2', { id: 'prod1' }],
    ]);
    const result = availableChildren(candidates, owners, 'prod1', [ref('p4')]);
    expect(result.map((c) => c._id)).toEqual(['p2', 'drafts.p3']);
  });

  it('offers only unowned children when creating a new owner', () => {
    const owners = new Map([['p1', { id: 'prod2' }]]);
    const result = availableChildren([{ _id: 'p1' }, { _id: 'p2' }], owners, undefined, []);
    expect(result.map((c) => c._id)).toEqual(['p2']);
  });
});

describe('countExisting', () => {
  it('counts only links whose target still exists', () => {
    const existing = new Set(['a', 'b']);
    expect(countExisting([ref('a'), ref('gone'), ref('b')], existing)).toBe(2);
  });

  it('returns 0 when there are no links', () => {
    expect(countExisting(undefined, new Set(['a']))).toBe(0);
  });
});
