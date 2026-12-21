import { InvoiceDocumentPdf } from '@mfranceschit/ui';
import { pdf } from '@react-pdf/renderer';

import { formatInvoiceNumber } from '@/shared/lib/format';
import type { Invoice } from '@/shared/types';

// btoa needs a binary string; chunk it so large PDFs don't blow the argument limit.
function toBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// Runs in the browser on purpose: @react-pdf/renderer's layout engine (yoga-layout) compiles
// its WASM from an inlined buffer, which workerd refuses, so this can never run in a server
// function. The bytes are handed to markInvoiceStatusFn, which uploads them to Sanity.
export async function renderInvoicePdfBase64(invoice: Invoice): Promise<string> {
  const blob = await pdf(
    <InvoiceDocumentPdf
      invoiceNumber={formatInvoiceNumber(invoice)}
      issueDate={invoice.issueDate}
      dueDate={invoice.dueDate}
      issuer={invoice.issuerSnapshot}
      billTo={{
        name: invoice.clientSnapshot.name,
        address: invoice.clientSnapshot.address,
        phone: invoice.clientSnapshot.phone,
        email: invoice.clientSnapshot.email,
      }}
      lineItems={invoice.lineItems}
      currency={invoice.currency}
      taxRate={invoice.taxRate}
      totals={invoice.totals}
      notes={invoice.notes}
    />,
  ).toBlob();

  return toBase64(new Uint8Array(await blob.arrayBuffer()));
}
