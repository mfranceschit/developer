# Work section: Experience, Products and Projects

## Intent

The portfolio lists 22 projects as a flat list. Several belong together: Backend, Frontend and
AI Interviewer are parts of one DevAccelerator product, and Cyber App, Cyber Web and Cyber Core
are parts of one Cyber product. The goal is to **tell the story** of each piece of work: where
Marco worked and in what role, what was delivered there, and how each part was made, with each
part keeping its own stack.

This change adds that structure to the data and the admin. The public portfolio is designed
later; its project queries stay as they are.

## Model

Three levels, strict: **every project belongs to exactly one product, and every product to
exactly one experience.** Freelance work sits under an experience for Marco's own company, so
there are no exceptions.

```
Experience   DevAccelerator · Fractional CTO · May–Dec 2026
  └── Product   Client Portal
        ├── Project   Client Portal: Backend     kinds: Code, Infrastructure
        ├── Project   Client Portal: Frontend    kinds: Code, Infrastructure
        └── Project   AI Interviewer             kinds: Code
  └── Product   Engineering practice
        └── Project   Engineering Foundations    kinds: Process, Documentation
```

Not all work is code. Work with an artifact (docs, a standard, CI/CD, a course) is a project
with the matching **kinds**. Ongoing responsibilities with no single artifact (leadership,
mentoring, release management) are **highlights** on the experience.

### `experience` (new document type)

| Field | Type | Notes |
|---|---|---|
| company | string | required |
| companyUrl | url | optional |
| logo | image | optional; same shape as other images |
| role | localeString | required (en required, es/pt default '') |
| startDate | date (`YYYY-MM-DD`) | required |
| endDate | date | optional; empty means current |
| summary | localeContent | the role narrative |
| highlights | array of localeString | ordered; responsibilities without an artifact |
| products | array of weak references to `product` | **ordered**: the order the story is told |

### `product` (new document type)

| Field | Type | Notes |
|---|---|---|
| name | string | required, not localized (matches `project.name`) |
| slug | slug object `{ _type: 'slug', current }` | required, same shape as project |
| client | string | optional: who it was built for, when that is not the employer (freelance/agency work) |
| url | url | optional |
| image | image | optional |
| summary | localeContent | what the product is |
| projects | array of weak references to `project` | **ordered** |

### `project` (existing; all current fields unchanged)

| Field | Type | Notes |
|---|---|---|
| kinds | array of enum strings | new, optional, multiple: `code`, `infrastructure`, `data`, `documentation`, `process`, `teaching` |

- "Technologies" is relabelled **"Technologies & tools"** in the admin only; the Sanity field
  stays `technologies`.
- No link field on project. Its product is found by looking up which product lists it.

### References

- Parents hold **ordered arrays of weak references** (`{ _type: 'reference', _ref, _weak: true,
  _key }`) to **published** IDs. Weak because a child may exist only as a draft when it is
  linked; a strong reference to a missing published document is rejected by Sanity.
- `_key` is required on every array item (Sanity arrays of objects). Generate with
  `crypto.randomUUID()` on the client.

## Approaches considered

- **A. Parents hold ordered lists** (chosen). The story order lives where the story is written;
  `project` gains only `kinds`. Risk: Sanity does not stop a project being in two products or
  none; the admin prevents it (see Integrity).
- B. Children point at their parent. "Exactly one parent" for free, but ordering needs a number
  field on every product and project, and project gains a link field.
- C. Products embedded in the experience document. Simplest storage, but no Products list,
  which contradicts the Work section Marco wants.

## Admin

### Navigation

```
WORK
  Experience     5
  Products      11
  Projects      22
```

Add `experience` and `product` count keys to `NavShell` and the dashboard counts that feed it.

### Lists (one route each: `/experience`, `/products`, `/projects`)

Same layout as the current Projects list (`PageHeader`, `Card`, `Table`, status badge), plus a
**filter bar** above the table. Filtering happens in the browser on the already-loaded list.
Filter state lives in the URL search params (TanStack Router `validateSearch`) so it survives
opening an item and coming back.

| List | Columns | Search matches | Filters | Sort options |
|---|---|---|---|---|
| Experience | Company, Role (en), Period, Products count, Status | company, role | status | Newest start date (default), Company A–Z |
| Products | Name, Experience, Client, Projects count, Status | name, client | experience, status | Experience then story order (default), Name A–Z |
| Projects | Name, Product, Kinds, Status | name, technologies | kinds (any of), product (incl. "Unassigned"), status | Name A–Z (default), Recently updated |

- Projects not listed by any product show an **"Unassigned"** badge in the Product column.
- Filtering and sorting are pure functions in `src/shared/lib/` with unit tests.

### Editors

All three follow the existing draft/publish model (`useDocument`, `useCreateDraft`,
`usePatchDraft`, `PublishingCard`, `EditorLayout`), each with its own form-level zod schema.

- **Experience editor:** fields above. Highlights are an ordered list of `LocaleField` rows
  (add, remove, move). Products are an ordered list: add with a `Combobox` of products not yet
  in any experience; remove; move up/down.
- **Product editor:** fields above, plus a read-only "Part of: {experience}" line (or "Not in an
  experience"). Projects are an ordered list: add with a `Combobox` of projects **not listed by
  any other product**; remove; move up/down.
- **Project editor:** existing form plus a **Kinds** checkbox group (existing `Checkbox`), the
  relabel, and a read-only "Part of: {product} · {experience}" line (or "Unassigned").

### Integrity

The admin, not Sanity, keeps "one parent each":

- Pickers only offer children not already assigned elsewhere.
- The Projects and Products lists flag unassigned items.
- "Assigned" is computed from the resolved list (draft preferred over published, as
  `resolveStatuses` already does), so a draft product's links count immediately.

### New UI component: `OrderedList` (in `packages/ui`)

No sortable list or drag-and-drop library exists. Add `OrderedList` following the component
recipe in `packages/ui/CLAUDE.md` (named function, Storybook story, exported types):

- Renders rows supplied by the caller (`renderItem`) with **Move up**, **Move down** and
  **Remove** buttons; first/last rows disable the matching move button.
- Controlled: `items`, `getKey`, `onChange(nextItems)`.
- Optional footer slot for the "add" control.
- Accessible button labels ("Move {label} up").

Used for experience products, experience highlights and product projects. Drag-and-drop is
out of scope.

## Shared code

- `shared/schemas.ts`: add `experienceSchema`, `productSchema`, `weakReferenceSchema`,
  `projectKindSchema`; add optional `kinds` to `projectSchema`. Types in `shared/types.ts`.
- Server: reuse the generic `listDocuments` / `getDocument` / `createDraft` / `patchDraft` /
  publish functions; no new server functions are expected. The "Part of" lookups load the
  product and experience lists (small) and resolve in the browser.
- Image stays optional on product and experience: build the `image` field only when an asset
  was uploaded. (Project creation without an image currently fails because an empty
  `asset._ref` is sent; fixing that for projects is a separate change, not part of this one.)

## Goals

- Experience, Products and Projects editable in the admin, with the links and their order.
- Kinds on projects.
- Search, filter and sort on all three lists.

## Non-goals

- Any change to the public portfolio (`apps/portfolio`), including its GROQ queries.
- Entering the real experience and product content (done afterwards in the admin).
- Drag-and-drop ordering, server-side filtering, pagination.
- Linking an experience to a billing `client`.

## Anti-goals

- Breaking existing projects or the portfolio build: every new project field is optional.
- Hand-rolled UI or colours in the admin; everything visual comes from `packages/ui`.

## Testing

- Unit tests for the new zod schemas (accept valid documents, reject missing required fields,
  accept weak references).
- Unit tests for filter/sort functions and the "assigned" computation.
- Storybook story for `OrderedList`.
- Manual run in the admin (Marco runs it): create an experience, a product, attach projects,
  reorder, publish, and confirm the existing portfolio still builds unchanged.

## Calls made while writing this (not yet confirmed by Marco)

- A product may be saved before it is added to an experience (it shows "Not in an
  experience" until then); the strict rule is enforced by flagging, not by blocking saves.
- Dates are stored as full `YYYY-MM-DD` using the existing `DatePicker`; display as month and
  year is a portfolio concern.
- No slug on experience yet; it is added when the Experience page is designed.
- Kind labels are English in the admin; localized labels belong to the portfolio work.
- Product `name` is not localized, matching `project.name`.

## Left to the builder

- Exact component props beyond those listed, file split to stay under 300 lines per file, and
  how the filter bar is composed from `Input`, `Select`, `Checkbox`/`Combobox`.
- Whether `Combobox` supports multi-select well enough for the kinds filter, or a checkbox
  group is used instead.
