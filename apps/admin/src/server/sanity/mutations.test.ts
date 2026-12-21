import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./client', () => ({
  draftSanityClient: {
    create: vi.fn(async (doc: Record<string, unknown>) => doc),
    getDocument: vi.fn(),
    createIfNotExists: vi.fn(async (doc: Record<string, unknown>) => doc),
    patch: vi.fn(() => ({
      set: vi.fn().mockReturnThis(),
      commit: vi.fn(async () => ({ _id: 'drafts.a', name: 'Patched' })),
    })),
    delete: vi.fn(async () => ({})),
  },
}));

import { draftSanityClient } from './client';
import { createDraft, deleteDraft, patchDraft } from './mutations';

const getDocumentMock = vi.mocked(draftSanityClient.getDocument) as unknown as ReturnType<
  typeof vi.fn<(id: string) => Promise<Record<string, unknown> | undefined>>
>;

beforeEach(() => {
  vi.clearAllMocks();
  getDocumentMock.mockResolvedValue({ _id: 'drafts.a', _type: 'client', name: 'Existing' });
});

describe('createDraft', () => {
  it('creates a document under drafts.<generated id>', async () => {
    const result = await createDraft('project', { name: 'New Project' });
    expect(draftSanityClient.create).toHaveBeenCalledWith(
      expect.objectContaining({ _type: 'project', name: 'New Project' }),
    );
    expect((draftSanityClient.create as ReturnType<typeof vi.fn>).mock.calls[0][0]._id).toMatch(
      /^drafts\./,
    );
    expect(result).toMatchObject({ _type: 'project', name: 'New Project' });
  });
});

describe('patchDraft', () => {
  it('patches the drafts.<id> document', async () => {
    const result = await patchDraft('a', { name: 'Patched' });
    expect(draftSanityClient.patch).toHaveBeenCalledWith('drafts.a');
    expect(draftSanityClient.createIfNotExists).not.toHaveBeenCalled();
    expect(result).toEqual({ _id: 'drafts.a', name: 'Patched' });
  });

  it('accepts an id already prefixed with drafts.', async () => {
    await patchDraft('drafts.a', { name: 'Patched' });
    expect(draftSanityClient.patch).toHaveBeenCalledWith('drafts.a');
  });

  it('seeds the draft from the published document on first edit', async () => {
    getDocumentMock.mockImplementation(async (docId: string) =>
      docId === 'drafts.a'
        ? undefined
        : {
            _id: 'a',
            _type: 'client',
            _rev: 'rev-1',
            _createdAt: '2026-01-01T00:00:00Z',
            _updatedAt: '2026-01-02T00:00:00Z',
            name: 'Published',
            email: 'a@x.com',
          },
    );

    await patchDraft('a', { name: 'Patched' });

    expect(draftSanityClient.createIfNotExists).toHaveBeenCalledWith({
      _id: 'drafts.a',
      _type: 'client',
      name: 'Published',
      email: 'a@x.com',
    });
    expect(draftSanityClient.patch).toHaveBeenCalledWith('drafts.a');
  });

  it('does not seed when neither the draft nor the published document exists', async () => {
    getDocumentMock.mockResolvedValue(undefined);

    await patchDraft('a', { name: 'Patched' });

    expect(draftSanityClient.createIfNotExists).not.toHaveBeenCalled();
  });
});

describe('deleteDraft', () => {
  it('deletes the drafts.<id> document', async () => {
    await deleteDraft('a');
    expect(draftSanityClient.delete).toHaveBeenCalledWith('drafts.a');
  });
});
