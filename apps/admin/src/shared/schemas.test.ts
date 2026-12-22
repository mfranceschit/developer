import { describe, expect, it } from 'vitest';
import {
  aboutSchema,
  certificationSchema,
  clientSchema,
  degreeSchema,
  experienceSchema,
  invoiceSchema,
  localeContentSchema,
  localeStringSchema,
  productSchema,
  projectSchema,
  sanityImageSchema,
  weakReferenceSchema,
} from './schemas';

describe('localeStringSchema', () => {
  it('accepts en/es/pt string map', () => {
    const result = localeStringSchema.parse({ en: 'Hello', es: 'Hola', pt: 'Olá' });
    expect(result).toEqual({ en: 'Hello', es: 'Hola', pt: 'Olá' });
  });

  it('rejects a missing default locale', () => {
    expect(() => localeStringSchema.parse({ es: 'Hola', pt: 'Olá' })).toThrow();
  });
});

describe('localeContentSchema', () => {
  it('accepts en/es/pt block arrays', () => {
    const block = [{ _type: 'block', children: [{ text: 'hi' }] }];
    const result = localeContentSchema.parse({ en: block, es: [], pt: [] });
    expect(result.en).toEqual(block);
  });
});

describe('sanityImageSchema', () => {
  it('accepts an image with hotspot, crop, and alt', () => {
    const image = {
      _type: 'image',
      asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
      hotspot: { x: 0.5, y: 0.5, height: 1, width: 1 },
      crop: { top: 0, bottom: 0, left: 0, right: 0 },
      alt: 'A photo',
    };
    expect(sanityImageSchema.parse(image)).toEqual(image);
  });

  it('accepts an image without hotspot/crop', () => {
    const image = {
      _type: 'image',
      asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
      alt: 'A photo',
    };
    expect(sanityImageSchema.parse(image)).toEqual(image);
  });
});

describe('projectSchema', () => {
  it('accepts a full project document', () => {
    const project = {
      _id: 'proj-1',
      _type: 'project',
      name: 'Portfolio',
      slug: { _type: 'slug', current: 'portfolio' },
      image: {
        _type: 'image',
        asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
        alt: 'Screenshot',
      },
      url: 'https://example.com',
      repository: 'https://github.com/example/example',
      description: { en: [], es: [], pt: [] },
      technologies: ['TypeScript', 'React'],
    };
    expect(projectSchema.parse(project)).toEqual(project);
  });

  it('accepts a private project with no repository URL', () => {
    const project = {
      _id: 'proj-2',
      _type: 'project',
      name: 'Client work',
      slug: { _type: 'slug', current: 'client-work' },
      image: {
        _type: 'image',
        asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
        alt: 'Screenshot',
      },
      url: 'https://example.com',
      repository: '',
      privateRepository: true,
      description: { en: [], es: [], pt: [] },
      technologies: [],
    };
    expect(projectSchema.parse(project)).toEqual(project);
  });

  it('rejects a plain-string slug, which the portfolio cannot read as slug.current', () => {
    const project = {
      _id: 'proj-1',
      _type: 'project',
      name: 'Portfolio',
      slug: 'portfolio',
      image: {
        _type: 'image',
        asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
        alt: 'Screenshot',
      },
      url: 'https://example.com',
      repository: 'https://github.com/example/example',
      description: { en: [], es: [], pt: [] },
      technologies: [],
    };
    expect(projectSchema.safeParse(project).success).toBe(false);
  });
});

describe('certificationSchema', () => {
  it('accepts a certification document', () => {
    const cert = {
      _id: 'cert-1',
      _type: 'certification',
      name: 'AWS SA',
      date: '2024-01-01',
      image: {
        _type: 'image',
        asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
        alt: 'Badge',
      },
      url: 'https://example.com/cert',
      issued: { en: 'Issued', es: 'Emitido', pt: 'Emitido' },
    };
    expect(certificationSchema.parse(cert)).toEqual(cert);
  });
});

describe('degreeSchema', () => {
  it('accepts a degree document', () => {
    const degree = {
      _id: 'deg-1',
      _type: 'degree',
      name: { en: 'BSc', es: 'Lic.', pt: 'Bacharel' },
      image: {
        _type: 'image',
        asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
        alt: 'Seal',
      },
      issued: { en: '2020', es: '2020', pt: '2020' },
    };
    expect(degreeSchema.parse(degree)).toEqual(degree);
  });
});

describe('aboutSchema', () => {
  it('parses a full about document', () => {
    const result = aboutSchema.parse({
      _id: 'about',
      _type: 'about',
      title: { en: 'Me', es: 'Yo', pt: 'Eu' },
      body: { en: [{ _type: 'block', children: [{ text: 'hi' }] }], es: [], pt: [] },
      stack: ['TypeScript', 'React'],
    });
    expect(result.title.en).toBe('Me');
    expect(result.stack).toEqual(['TypeScript', 'React']);
  });

  it('defaults es/pt locale strings and empty stack', () => {
    const result = aboutSchema.parse({
      _id: 'drafts.about',
      _type: 'about',
      title: { en: 'Me' },
      body: { en: [] },
      stack: [],
    });
    expect(result.title.es).toBe('');
    expect(result.title.pt).toBe('');
  });
});

describe('clientSchema', () => {
  it('accepts a client with optional taxId/defaultRate', () => {
    const client = {
      _id: 'client-1',
      _type: 'client',
      name: 'Acme Inc',
      email: 'billing@acme.test',
      phone: '+1 555 0100',
      address: '123 Main St',
      currency: 'USD',
    };
    expect(clientSchema.parse(client)).toEqual(client);
  });
});

describe('invoiceSchema', () => {
  it('accepts a draft invoice', () => {
    const invoice = {
      _id: 'invoice-1',
      _type: 'invoice',
      seq: 7,
      issuerSnapshot: {
        name: 'Marco Franceschi',
        taxId: '123',
        address: 'Street 1',
        phone: '555',
        email: 'me@mfranceschit.com',
      },
      client: { _ref: 'client-1', _type: 'reference' },
      clientSnapshot: {
        name: 'Acme Inc',
        email: 'billing@acme.test',
        phone: '+1 555 0100',
        address: '123 Main St',
        currency: 'USD',
      },
      issueDate: '2026-07-12',
      currency: 'USD',
      lineItems: [{ quantity: 2, description: 'Consulting', unitPrice: 100 }],
      taxRate: 21,
      status: 'draft' as const,
      totals: { subtotal: 200, vat: 42, total: 242 },
    };
    expect(invoiceSchema.parse(invoice)).toEqual(invoice);
  });

  it('rejects an invalid status', () => {
    const invoice = {
      _id: 'invoice-1',
      _type: 'invoice',
      seq: 7,
      issuerSnapshot: {
        name: 'Marco Franceschi',
        taxId: '123',
        address: 'Street 1',
        phone: '555',
        email: 'me@mfranceschit.com',
      },
      client: { _ref: 'client-1', _type: 'reference' },
      clientSnapshot: {
        name: 'Acme Inc',
        email: 'billing@acme.test',
        phone: '+1 555 0100',
        address: '123 Main St',
        currency: 'USD',
      },
      issueDate: '2026-07-12',
      currency: 'USD',
      lineItems: [],
      taxRate: 21,
      status: 'archived',
      totals: { subtotal: 0, vat: 0, total: 0 },
    };
    expect(() => invoiceSchema.parse(invoice)).toThrow();
  });
});

const projectFixture = {
  _id: 'proj-3',
  _type: 'project',
  name: 'Backend',
  slug: { _type: 'slug', current: 'backend' },
  image: {
    _type: 'image',
    asset: { _ref: 'image-abc-100x100-png', _type: 'reference' },
    alt: 'Diagram',
  },
  url: 'https://example.com',
  repository: '',
  description: { en: [], es: [], pt: [] },
  technologies: ['Python'],
};

describe('projectSchema kinds', () => {
  it('accepts a project without kinds', () => {
    expect(projectSchema.parse(projectFixture)).toEqual(projectFixture);
  });

  it('accepts several kinds', () => {
    const project = { ...projectFixture, kinds: ['code', 'infrastructure'] };
    expect(projectSchema.parse(project).kinds).toEqual(['code', 'infrastructure']);
  });

  it('rejects an unknown kind', () => {
    expect(() => projectSchema.parse({ ...projectFixture, kinds: ['design'] })).toThrow();
  });
});

const ref = (id: string) => ({ _type: 'reference', _ref: id, _weak: true, _key: `k-${id}` });

describe('weakReferenceSchema', () => {
  it('rejects a strong reference', () => {
    expect(() => weakReferenceSchema.parse({ ...ref('a'), _weak: false })).toThrow();
  });

  it('rejects an empty _ref', () => {
    expect(() => weakReferenceSchema.parse(ref(''))).toThrow();
  });
});

const experienceFixture = {
  _id: 'exp-1',
  _type: 'experience',
  company: 'DevAccelerator',
  companyUrl: 'https://web.devaccelerator.app/',
  role: { en: 'Fractional CTO', es: 'CTO fraccional', pt: 'CTO fracionado' },
  startDate: '2026-05-01',
  endDate: '2026-12-01',
  summary: { en: [], es: [], pt: [] },
  highlights: [{ _key: 'h1', en: 'Ran every release', es: '', pt: '' }],
  products: [ref('prod-1')],
};

describe('experienceSchema', () => {
  it('accepts a full experience', () => {
    expect(experienceSchema.parse(experienceFixture)).toEqual(experienceFixture);
  });

  it('defaults highlights and products to empty lists', () => {
    const { highlights: _h, products: _p, ...rest } = experienceFixture;
    const parsed = experienceSchema.parse(rest);
    expect(parsed.highlights).toEqual([]);
    expect(parsed.products).toEqual([]);
  });

  it('rejects a month-only start date', () => {
    expect(() => experienceSchema.parse({ ...experienceFixture, startDate: '2026-05' })).toThrow();
  });

  it('rejects a missing company', () => {
    const { company: _c, ...rest } = experienceFixture;
    expect(() => experienceSchema.parse(rest)).toThrow();
  });
});

describe('productSchema', () => {
  it('accepts a product without client, url or image', () => {
    const product = {
      _id: 'prod-1',
      _type: 'product',
      name: 'Client Portal',
      slug: { _type: 'slug', current: 'client-portal' },
      summary: { en: [], es: [], pt: [] },
      projects: [ref('p1'), ref('p2')],
    };
    expect(productSchema.parse(product)).toEqual(product);
  });
});

describe('cleared optional fields', () => {
  it('accepts an experience with empty company URL and end date', () => {
    const parsed = experienceSchema.parse({ ...experienceFixture, companyUrl: '', endDate: '' });
    expect(parsed.endDate).toBe('');
  });

  it('accepts a product with an empty URL and client', () => {
    const product = {
      _id: 'prod-2',
      _type: 'product',
      name: 'Printsmart',
      slug: { _type: 'slug', current: 'printsmart' },
      client: '',
      url: '',
      summary: { en: [], es: [], pt: [] },
      projects: [],
    };
    expect(productSchema.parse(product).url).toBe('');
  });
});

describe('tagline', () => {
  const productFixture = {
    _id: 'prod-3',
    _type: 'product',
    name: 'Cyber',
    slug: { _type: 'slug', current: 'cyber' },
    summary: { en: [], es: [], pt: [] },
    projects: [],
  };

  it('accepts a project with a tagline', () => {
    const tagline = {
      en: 'A shared library.',
      es: 'Una librería compartida.',
      pt: 'Uma biblioteca compartilhada.',
    };
    expect(projectSchema.parse({ ...projectFixture, tagline }).tagline).toEqual(tagline);
  });

  it('accepts a product with a tagline', () => {
    const tagline = { en: 'The platform behind Cyber Day.', es: '', pt: '' };
    expect(productSchema.parse({ ...productFixture, tagline }).tagline?.en).toBe(
      'The platform behind Cyber Day.',
    );
  });

  it('keeps tagline optional', () => {
    expect(projectSchema.parse(projectFixture).tagline).toBeUndefined();
  });
});
