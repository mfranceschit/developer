# Work section: Experience, Products and Projects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `experience` and `product` content types to the admin, link them as Experience → Product → Project with ordered weak references, add `kinds` to projects, and give all three lists search, filters and sorting.

**Architecture:** New types reuse the generic draft/publish content path (`listDocuments`, `getDocument`, `createDraft`, `patchDraft`, publish). Parents hold ordered arrays of weak references to published IDs. Relationship lookups ("Part of", "Unassigned", picker availability) and list filtering are pure functions in `src/shared/lib/`, computed in the browser from the loaded lists. Filter state lives in URL search params.

**Tech Stack:** TanStack Start + Router, TanStack Query, react-hook-form + zod, Sanity, `@mfranceschit/ui` (Ark UI + Tailwind), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-22-work-experience-products-design.md`

## Global Constraints

- `apps/portfolio` is not touched, including its GROQ queries.
- Every new field on `project` is optional; existing documents must keep parsing.
- All UI and colours come from `@mfranceschit/ui`; admin code composes them only (root `CLAUDE.md` HARD RULE). New primitives go in `packages/ui` with a Storybook story.
- Imports use the `@/` alias, never `../`. `import type` for type-only imports. Max 300 lines per file, one component per file.
- Routes, features and widgets never import `server/sanity/*`; only `server/functions/*`.
- References are `{ _type: 'reference', _ref: <published id>, _weak: true, _key }`; `_ref` never has the `drafts.` prefix.
- Kinds enum, in this order: `code`, `infrastructure`, `data`, `documentation`, `process`, `teaching`. Labels: Code, Infrastructure, Data, Documentation, Process, Teaching.
- Commit format `type(scope): description`; no `Co-Authored-By` lines, no generated-by footers.
- Do not run `pnpm dev`/`build`; Marco runs the app.

## Review Focus

1. **A child that exists only as a draft is linked.** The stored `_ref` must be the published ID (no `drafts.` prefix), or the link breaks on publish. Pinned in Task 2.
2. **A project already in another product.** The picker must not offer it, but must still offer projects already in the product being edited (and must not offer ones already in the current form list). Pinned in Task 2.
3. **Search with case and accents.** "energy" finds EnergyBillKill; "ingenieria" finds "Ingeniería". Pinned in Task 3.
4. **A reference to a project that no longer exists.** Relations and lists must not crash; the editor shows the row as "Missing item" with a Remove button. Pinned in Tasks 2 and 6.
5. **Existing projects with no `kinds`.** They load in the editor with no boxes ticked and are excluded (not crashed on) when a kind filter is active. Pinned in Task 3.

---

### Task 1: Schemas, types and shared ID helpers

**Files:**
- Create: `apps/admin/src/shared/lib/ids.ts` (move `toDraftId` / `toPublishedId` from `server/sanity/ids.ts`; delete the old file and update its importers: `server/sanity/mutations.ts`, `queries.ts`, `publish.ts`, and any tests). Reason: `shared/lib/workRelations.ts` (Task 2) needs `toPublishedId` in browser code, which may not import `server/sanity/*`.
- Modify: `apps/admin/CLAUDE.md` (the line naming `server/sanity/ids.ts` now names `shared/lib/ids.ts`)
- Modify: `apps/admin/src/shared/schemas.ts`, `apps/admin/src/shared/types.ts`
- Test: `apps/admin/src/shared/schemas.test.ts`

**Interfaces:**
- Produces:
  - `PROJECT_KINDS` (readonly tuple, order above), `projectKindSchema`, `type ProjectKind`
  - `PROJECT_KIND_LABELS: Record<ProjectKind, string>`
  - `weakReferenceSchema` → `type WeakReference = { _type: 'reference'; _ref: string; _weak: true; _key: string }`
  - `highlightSchema` = `localeStringSchema` + `_key: string`
  - `experienceSchema` / `type Experience`: `_id`, `_type: 'experience'`, `company` (min 1), `companyUrl?` (url), `logo?` (`sanityImageSchema`), `role` (`localeStringSchema`), `startDate` (`/^\d{4}-\d{2}-\d{2}$/`), `endDate?` (same regex), `summary` (`localeContentSchema`), `highlights` (array of `highlightSchema`, default `[]`), `products` (array of `weakReferenceSchema`, default `[]`)
  - `productSchema` / `type Product`: `_id`, `_type: 'product'`, `name` (min 1), `slug` (same shape as project), `client?`, `url?` (url), `image?` (`sanityImageSchema`), `summary` (`localeContentSchema`), `projects` (array of `weakReferenceSchema`, default `[]`)
  - `projectSchema` gains `kinds: z.array(projectKindSchema).optional()`
  - `toDraftId(id: string): string`, `toPublishedId(id: string): string` from `@/shared/lib/ids`

- [ ] **Step 1: Write failing tests** in `schemas.test.ts`:
  - `experienceSchema` accepts a full experience with one highlight and one weak product reference; output equals input.
  - `experienceSchema` defaults `highlights` and `products` to `[]` when absent.
  - `experienceSchema` rejects `startDate: '2026-05'` and a missing `company`.
  - `productSchema` accepts a product with no `client`, `url` or `image` and two project references.
  - `weakReferenceSchema` rejects `_weak: false` and an empty `_ref`.
  - `projectSchema` still accepts the existing full-project fixture with no `kinds`, and accepts `kinds: ['code', 'infrastructure']`; rejects `kinds: ['design']`.
- [ ] **Step 2: Run, expect failures:** `pnpm --filter @mfranceschit/admin exec vitest run src/shared/schemas.test.ts` → FAIL (exports missing).
- [ ] **Step 3: Implement** the schemas and types listed above; move the ID helpers and update importers.
- [ ] **Step 4: Run tests and typecheck:** the vitest command above → PASS; `pnpm --filter @mfranceschit/admin typecheck` → 0 errors; `pnpm --filter @mfranceschit/admin exec vitest run` → all PASS.
- [ ] **Step 5: Commit** `feat(admin): add experience, product and project kind schemas`

### Task 2: Work relations

**Files:**
- Create: `apps/admin/src/shared/lib/workRelations.ts`
- Test: `apps/admin/src/shared/lib/workRelations.test.ts`

**Interfaces:**
- Consumes: `toPublishedId`, `WeakReference` (Task 1).
- Produces:
  - `toWeakRef(id: string): WeakReference` — `_ref = toPublishedId(id)`, `_key = crypto.randomUUID()`.
  - `type ProductOwner = { id: string; name: string }`, `type ExperienceOwner = { id: string; company: string; role: string }` (role = `role.en`).
  - `type WorkRelations = { productByProject: Map<string, ProductOwner>; experienceByProduct: Map<string, ExperienceOwner> }`, keys are published IDs.
  - `buildWorkRelations(products: Array<Pick<Product, '_id' | 'name' | 'projects'>>, experiences: Array<Pick<Experience, '_id' | 'company' | 'role' | 'products'>>): WorkRelations`. Arrays may be undefined on legacy data; treat as empty. Owner IDs are published IDs.
  - `availableChildren<T extends { _id: string }>(candidates: T[], owners: Map<string, { id: string }>, ownerId: string | undefined, currentRefs: WeakReference[]): T[]` — keeps a candidate when it has no owner or its owner is `ownerId`, and its published ID is not already in `currentRefs`.

- [ ] **Step 1: Write failing tests:**
  - `toWeakRef('drafts.abc')` → `{ _type: 'reference', _ref: 'abc', _weak: true }` and a non-empty `_key`.
  - `buildWorkRelations` maps project `p1` → product `{ id: 'prod1', name: 'Client Portal' }` and product `prod1` → experience `{ id: 'exp1', company: 'DevAccelerator', role: 'Fractional CTO' }`, when the product row has `_id: 'drafts.prod1'` (draft-only).
  - A product whose `projects` is `undefined` and a ref to a non-existent project (`p-missing`) do not throw; `p-missing` maps to its product (the map records refs, not existence).
  - `availableChildren`: candidates `p1` (owned by `prod2`), `p2` (owned by `prod1`), `p3` (unowned), `p4` (unowned but in `currentRefs`), editing `prod1` → returns `[p2, p3]`.
- [ ] **Step 2: Run, expect FAIL:** `pnpm --filter @mfranceschit/admin exec vitest run src/shared/lib/workRelations.test.ts`.
- [ ] **Step 3: Implement** the functions above.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(admin): compute experience and product relationships`

### Task 3: List filters, sorting and search params

**Files:**
- Create: `apps/admin/src/shared/lib/workFilters.ts`
- Test: `apps/admin/src/shared/lib/workFilters.test.ts`

**Interfaces:**
- Consumes: `WorkRelations` (Task 2), `ProjectKind`, `Project`, `Product`, `Experience`, `DocumentStatus` (Task 1).
- Produces:
  - `normalizeSearch(text: string): string` — lower-case, strip diacritics (`normalize('NFD')` and remove combining marks), trim.
  - `UNASSIGNED = '__unassigned'`.
  - `projectListSearchSchema` = `{ q: string (catch ''), kinds: ProjectKind[] (catch []), product: string (catch '') , status: DocumentStatus | 'all' (catch 'all'), sort: 'name' | 'updated' (catch 'name') }`; `type ProjectListSearch`.
  - `productListSearchSchema` = `{ q, experience: string (catch ''), status, sort: 'story' | 'name' (catch 'story') }`; `type ProductListSearch`.
  - `experienceListSearchSchema` = `{ q, status, sort: 'start' | 'company' (catch 'start') }`; `type ExperienceListSearch`.
  - `filterProjects(rows: Array<Project & { _status: DocumentStatus; _updatedAt?: string }>, search: ProjectListSearch, relations: WorkRelations)`: `q` matches name or any technology; `kinds` keeps rows having **any** selected kind (rows without `kinds` are excluded when `kinds` is non-empty); `product` = '' all, `UNASSIGNED` = no owner, otherwise owner ID; sort `name` A–Z (locale compare), `updated` newest `_updatedAt` first.
  - `filterProducts(rows, search: ProductListSearch, relations, experiences: Array<Pick<Experience, '_id' | 'company' | 'products'>>)`: `q` matches name or client; `experience` = '' all, `UNASSIGNED` = no owner, else owner ID; sort `story` = by owning experience company A–Z, then index in that experience's `products`, unowned last; `name` A–Z.
  - `filterExperiences(rows, search: ExperienceListSearch)`: `q` matches company or `role.en`; sort `start` = newest `startDate` first, `company` A–Z.
  - All three apply `status` ('all' or exact match).

- [ ] **Step 1: Write failing tests:**
  - `normalizeSearch(' Ingeniería ')` → `'ingenieria'`.
  - `filterProjects` with `q: 'energy'` returns EnergyBillKill; with `q: 'fastapi'` returns the project whose technologies include FastAPI.
  - `kinds: ['infrastructure']` returns only rows whose `kinds` include it; a row with `kinds` undefined is excluded and nothing throws.
  - `product: UNASSIGNED` returns only rows with no owner in `relations`.
  - `sort: 'updated'` orders by `_updatedAt` descending.
  - `filterProducts` story sort: experience "AutoCloud" products before "DevAccelerator" products, and within DevAccelerator in its `products` order; an unowned product last.
  - `filterExperiences` default sort puts `startDate: '2026-05-01'` before `'2024-01-01'`.
  - `projectListSearchSchema.parse({ kinds: 'nonsense', sort: 'x' })` → `kinds: []`, `sort: 'name'`.
- [ ] **Step 2: Run, expect FAIL:** `pnpm --filter @mfranceschit/admin exec vitest run src/shared/lib/workFilters.test.ts`.
- [ ] **Step 3: Implement** the functions and schemas above.
- [ ] **Step 4: Run → PASS.**
- [ ] **Step 5: Commit** `feat(admin): add search, filter and sort for work lists`

### Task 4: `OrderedList` component in `packages/ui`

**Files:**
- Create: `packages/ui/src/components/OrderedList/OrderedList.tsx`, `OrderedList.stories.tsx`, `index.ts`
- Modify: `packages/ui/src/components/index.ts` (export component and types)

**Interfaces:**
- Produces:
  ```ts
  export type OrderedListProps<T> = {
    items: T[];
    getKey: (item: T) => string;
    getLabel: (item: T) => string;      // used in button aria-labels
    renderItem: (item: T, index: number) => ReactNode;
    onChange: (next: T[]) => void;
    footer?: ReactNode;                  // slot for the "add" control
    emptyText?: string;                  // default 'Nothing added yet'
    className?: string;
  };
  export function OrderedList<T>(props: OrderedListProps<T>): JSX.Element;
  ```
- Behaviour: each row shows `renderItem` plus three `Button`s (existing component, small/ghost style per `Button` variants): Move up (disabled on first row), Move down (disabled on last row), Remove. aria-labels: `Move {label} up`, `Move {label} down`, `Remove {label}`. Colours only from tokens; follow `Button.tsx` styling pattern from `packages/ui/CLAUDE.md`.

- [ ] **Step 1: Implement** the component as a named function declaration.
- [ ] **Step 2: Story** with states: three items, one item (both moves disabled), empty with footer, and an interactive story using local state.
- [ ] **Step 3: Verify:** `pnpm --filter @mfranceschit/ui typecheck` → 0 errors. Ask Marco to check the story in Storybook.
- [ ] **Step 4: Commit** `feat(ui): add OrderedList component`

### Task 5: Navigation and counts

**Files:**
- Modify: `apps/admin/src/shared/lib/dashboard.ts` (`counts` gains `experience` and `products`; `buildDashboard` input gains `experiences` and `products`), `apps/admin/src/server/sanity/dashboard.ts` (list `experience` and `product`), `apps/admin/src/widgets/NavShell/NavShell.tsx` (`CountKey` gains `'experience' | 'products'`; Work group links in order: Experience `/experience`, Products `/products`, Projects `/projects`)
- Test: `apps/admin/src/shared/lib/dashboard.test.ts`, `apps/admin/src/server/sanity/dashboard.test.ts`

**Interfaces:**
- Produces: `DashboardData['counts']` = `{ projects, experience, products, certifications, degrees, clients, invoices }`.

- [ ] **Step 1: Update failing tests:** the existing `counts` expectation becomes `{ projects: 2, experience: 1, products: 1, certifications: 1, degrees: 1, clients: 1, invoices: 0 }` with one experience and one product in the input; the server test expects `listDocuments` called with `'experience'` and `'product'`.
- [ ] **Step 2: Run, expect FAIL:** `pnpm --filter @mfranceschit/admin exec vitest run src/shared/lib/dashboard.test.ts src/server/sanity/dashboard.test.ts`.
- [ ] **Step 3: Implement** the count changes and nav links.
- [ ] **Step 4: Run → PASS;** admin typecheck → 0 errors.
- [ ] **Step 5: Commit** `feat(admin): add experience and products to the work navigation`

### Task 6: Shared work widgets and hooks

**Files:**
- Create: `apps/admin/src/features/work/useWorkRelations.ts`, `apps/admin/src/widgets/ListFilterBar/ListFilterBar.tsx`, `apps/admin/src/widgets/RefListField/RefListField.tsx`, `apps/admin/src/widgets/PartOfLine/PartOfLine.tsx`

**Interfaces:**
- Consumes: `useDocumentList` (existing), `buildWorkRelations`, `availableChildren`, `toWeakRef` (Task 2), `OrderedList` (Task 4).
- Produces:
  - `useWorkRelations(): { relations: WorkRelations; products: ProductRow[]; experiences: ExperienceRow[]; projects: ProjectRow[]; isLoading: boolean }` built from `useDocumentList('product' | 'experience' | 'project')`; rows are `T & { _status: DocumentStatus }`.
  - `ListFilterBar` props: `search: string; onSearchChange(v: string)`, `searchPlaceholder: string`, `children?: ReactNode` (extra filter controls), `sort: { value: string; options: { value: string; label: string }[]; onChange(v: string) }`. Composes `Input` and `Select`; layout-only Tailwind.
  - `RefListField<T extends { _id: string }>` props: `value: WeakReference[]; onChange(next: WeakReference[])`, `candidates: T[]` (already filtered with `availableChildren`), `all: T[]` (to resolve labels), `getLabel(item: T): string`, `addPlaceholder: string`. Renders `OrderedList` of refs; a ref whose `_ref` matches no item in `all` renders as "Missing item" and can still be removed; footer is a `Combobox` over `candidates` that appends `toWeakRef(item._id)`.
  - `PartOfLine` props: `parts: string[] | null; emptyText: string` — renders "Part of: a · b" or `emptyText`, using existing text tokens.

- [ ] **Step 1: Implement** the four files.
- [ ] **Step 2: Verify:** admin typecheck → 0 errors.
- [ ] **Step 3: Commit** `feat(admin): add shared widgets for work relationships`

### Task 7: Projects — kinds, relabel, Part of, list filters

**Files:**
- Modify: `apps/admin/src/routes/projects/$id.tsx`, `apps/admin/src/routes/projects/index.tsx`
- Create: `apps/admin/src/features/work/KindsField.tsx` (required: `$id.tsx` is already 282 lines)

**Interfaces:**
- Consumes: `PROJECT_KINDS`, `PROJECT_KIND_LABELS` (Task 1), `projectListSearchSchema`, `filterProjects`, `UNASSIGNED` (Task 3), `useWorkRelations`, `ListFilterBar`, `PartOfLine` (Task 6).

- [ ] **Step 1: Editor:** form schema gains `kinds: z.array(projectKindSchema)`; `toFormValues` uses `project?.kinds ?? []`; saved doc includes `kinds`. Kinds field = one `Checkbox` per kind in enum order, in the Details card. Label "Technologies" → "Technologies & tools". `PartOfLine` under the header with `[product.name, experience.company]` from `relations`, or `emptyText: 'Unassigned'`.
- [ ] **Step 2: List:** `validateSearch: projectListSearchSchema`; rows go through `filterProjects`. Columns: Name, Product (owner name, or `Badge` "Unassigned"), Kinds (labels joined), Status. Filter bar: search; kinds `Combobox` (multi) or checkbox group; product `Select` with "All products", "Unassigned" and each product; status `Select`; sort `Select` (Name A–Z, Recently updated). Subtitle counts unchanged.
- [ ] **Step 3: Verify:** admin typecheck → 0 errors; full admin vitest run → PASS.
- [ ] **Step 4: Commit** `feat(admin): add kinds, product link and filters to projects`

### Task 8: Products — list and editor

**Files:**
- Create: `apps/admin/src/routes/products/index.tsx`, `apps/admin/src/routes/products/$id.tsx`

**Interfaces:**
- Consumes: `productSchema` types (Task 1), `availableChildren`, `relations` (Tasks 2, 6), `productListSearchSchema`, `filterProducts` (Task 3), `RefListField`, `PartOfLine`, `ListFilterBar` (Task 6), existing `EditorLayout`, `PublishingCard`, `ImageUploader`, `RichTextEditor` per-locale pattern from `routes/projects/$id.tsx`.

- [ ] **Step 1: Editor** at `/products/$id` (`'new'` = create): fields name*, slug*, client, url, image (+ alt), summary (EN/ES/PT `SegmentedControl` + `RichTextEditor`, as in the project editor), projects via `RefListField` with candidates `availableChildren(projects, relations.productByProject, toPublishedId(id), currentRefs)`. `PartOfLine` shows the owning experience (`[company, role]`) or "Not in an experience". The saved doc includes `image` **only** when an asset exists (uploaded or already stored). Header eyebrow `'Work · Product'`.
- [ ] **Step 2: List** at `/products`: `validateSearch: productListSearchSchema`; columns Name, Experience (company, or `Badge` "Not in an experience"), Client, Projects (count), Status; filter bar: search, experience `Select` ("All", "Not in an experience", each experience), status, sort (Story order, Name A–Z). "New product" button.
- [ ] **Step 3: Verify:** admin typecheck → 0 errors; full vitest run → PASS.
- [ ] **Step 4: Commit** `feat(admin): add products list and editor`

### Task 9: Experience — list and editor

**Files:**
- Create: `apps/admin/src/routes/experience/index.tsx`, `apps/admin/src/routes/experience/$id.tsx`, `apps/admin/src/features/work/HighlightsField.tsx`

**Interfaces:**
- Consumes: `experienceSchema` types (Task 1), `availableChildren`, relations (Tasks 2, 6), `experienceListSearchSchema`, `filterExperiences` (Task 3), `RefListField`, `ListFilterBar` (Task 6), `OrderedList` (Task 4), existing `LocaleField`, `DatePicker`, `ImageUploader`, `RichTextEditor`.

- [ ] **Step 1: HighlightsField:** `OrderedList` of highlight items, each a `LocaleField` (en/es/pt); footer button "Add highlight" appends `{ _key: crypto.randomUUID(), en: '', es: '', pt: '' }`.
- [ ] **Step 2: Editor** at `/experience/$id`: company*, companyUrl, logo (+ alt, only saved when an asset exists), role* (`LocaleField`), startDate* and endDate (`DatePicker`, stored `YYYY-MM-DD`; empty end date omitted), summary (EN/ES/PT rich text), highlights (`HighlightsField`), products via `RefListField` with candidates `availableChildren(products, relations.experienceByProduct, toPublishedId(id), currentRefs)`. Header eyebrow `'Work · Experience'`.
- [ ] **Step 3: List** at `/experience`: `validateSearch: experienceListSearchSchema`; columns Company, Role (en), Period (`startDate – endDate` or `startDate – Present`), Products (count), Status; filter bar: search, status, sort (Newest first, Company A–Z). "New experience" button.
- [ ] **Step 4: Verify:** admin typecheck → 0 errors; full vitest run → PASS; `pnpm check` reports no new Biome errors in changed files (Marco's environment runs it; run only the check, not format).
- [ ] **Step 5: Commit** `feat(admin): add experience list and editor`

### Task 10: Hand-off check

- [ ] **Step 1:** Confirm `git diff main --stat -- apps/portfolio` is empty.
- [ ] **Step 2:** Ask Marco to run the admin and walk this path: create an experience, create a product inside it, attach two projects, reorder them, tick kinds on a project, filter each list, publish, and confirm the project editor shows "Part of".
