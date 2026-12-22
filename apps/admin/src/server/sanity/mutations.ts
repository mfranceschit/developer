import { randomUUID } from 'node:crypto';
import { draftSanityClient } from './client';
import { toDraftId, toPublishedId } from '@/shared/lib/ids';

export async function createDraft<T extends Record<string, unknown>>(
  type: string,
  doc: Omit<T, '_id' | '_type'>,
): Promise<T> {
  const _id = `drafts.${randomUUID()}`;
  const created = await draftSanityClient.create({ ...doc, _id, _type: type });
  return created as unknown as T;
}

// A published document has no `drafts.` copy until someone edits it, and Sanity cannot patch a
// document that does not exist. Seed the draft from the published version first, the way Studio
// does on first edit. The system fields are dropped so the copy is created rather than treated as
// a revision of the published document.
async function ensureDraft(id: string, draftId: string): Promise<void> {
  const existing = await draftSanityClient.getDocument(draftId);
  if (existing) return;

  const published = await draftSanityClient.getDocument(toPublishedId(id));
  if (!published) return;

  const seed: Record<string, unknown> = { ...published, _id: draftId };
  delete seed._rev;
  delete seed._createdAt;
  delete seed._updatedAt;
  await draftSanityClient.createIfNotExists(seed as typeof published);
}

export async function patchDraft<T>(id: string, patch: Partial<T>): Promise<T> {
  const draftId = toDraftId(id);
  await ensureDraft(id, draftId);
  const result = await draftSanityClient
    .patch(draftId)
    .set(patch as Record<string, unknown>)
    .commit();
  return result as T;
}

export async function deleteDraft(id: string): Promise<void> {
  const draftId = toDraftId(id);
  await draftSanityClient.delete(draftId);
}
