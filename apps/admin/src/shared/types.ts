import type { z } from 'zod';
import type {
  aboutSchema,
  businessProfileSchema,
  certificationSchema,
  clientSchema,
  degreeSchema,
  experienceSchema,
  highlightSchema,
  invoiceSchema,
  invoiceStatusSchema,
  invoiceTotalsSchema,
  lineItemSchema,
  localeContentSchema,
  localeStringSchema,
  productSchema,
  projectKindSchema,
  projectSchema,
  sanityImageSchema,
  weakReferenceSchema,
} from './schemas';

export type About = z.infer<typeof aboutSchema>;
export type LocaleString = z.infer<typeof localeStringSchema>;
export type LocaleContent = z.infer<typeof localeContentSchema>;
export type SanityImage = z.infer<typeof sanityImageSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectKind = z.infer<typeof projectKindSchema>;
export type WeakReference = z.infer<typeof weakReferenceSchema>;
export type Highlight = z.infer<typeof highlightSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Product = z.infer<typeof productSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type Degree = z.infer<typeof degreeSchema>;
export type BusinessProfile = z.infer<typeof businessProfileSchema>;
export type Client = z.infer<typeof clientSchema>;
export type LineItem = z.infer<typeof lineItemSchema>;
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
export type InvoiceTotals = z.infer<typeof invoiceTotalsSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;

export type DocumentStatus = 'published' | 'draft' | 'unpublished-changes';
