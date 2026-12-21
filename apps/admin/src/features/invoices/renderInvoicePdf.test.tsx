import { describe, expect, it, vi } from 'vitest';

// Only `pdf` is stubbed — the real layout engine compiles WASM and fetches fonts, neither of
// which belongs in a unit test. Everything else stays real so the document module still builds.
vi.mock('@react-pdf/renderer', async () => {
  const actual = await vi.importActual<typeof import('@react-pdf/renderer')>(
    '@react-pdf/renderer',
  );
  return {
    ...actual,
    pdf: vi.fn(() => ({ toBlob: async () => new Blob([new Uint8Array([37, 80, 68, 70, 45])]) })),
  };
});

import { InvoiceDocumentPdf } from '@mfranceschit/ui';
import { pdf } from '@react-pdf/renderer';
import type { Invoice } from '@/shared/types';
import { renderInvoicePdfBase64 } from './renderInvoicePdf';

const invoice: Invoice = {
  _id: 'inv-1',
  _type: 'invoice',
  seq: 7,
  issuerSnapshot: { name: 'Me', taxId: 'X1', address: 'Street 1', phone: '+1', email: 'me@x.com' },
  client: { _ref: 'client-1', _type: 'reference' },
  clientSnapshot: { name: 'Acme', email: 'a@x.com', phone: '+2', address: 'Ave 2', currency: 'USD' },
  issueDate: '2026-06-30',
  currency: 'USD',
  lineItems: [{ quantity: 1, description: 'Software Development', unitPrice: 5750 }],
  taxRate: 0,
  status: 'draft',
  totals: { subtotal: 5750, vat: 0, total: 5750 },
};

describe('renderInvoicePdfBase64', () => {
  it('returns the rendered bytes as base64', async () => {
    const result = await renderInvoicePdfBase64(invoice);

    expect(atob(result)).toBe('%PDF-');
  });

  it('renders the invoice document with the formatted number and snapshot details', async () => {
    await renderInvoicePdfBase64(invoice);

    const [element] = vi.mocked(pdf).mock.calls[0] ?? [];
    if (!element) throw new Error('pdf was never called');

    expect(element.type).toBe(InvoiceDocumentPdf);
    expect(element.props).toMatchObject({
      invoiceNumber: 'INV-2026-007',
      issueDate: '2026-06-30',
      issuer: invoice.issuerSnapshot,
      billTo: { name: 'Acme', address: 'Ave 2', phone: '+2', email: 'a@x.com' },
      currency: 'USD',
      taxRate: 0,
      totals: { subtotal: 5750, vat: 0, total: 5750 },
    });
  });
});
