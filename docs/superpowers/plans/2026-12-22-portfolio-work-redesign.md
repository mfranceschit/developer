# Portfolio Work Section Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the Experience -> Product -> Project story on developer.mfranceschit.com: a projects index by experience, product pages for multi-project products, and product context on project pages.

**Architecture:** Three PRs. (1) Admin gains an optional `tagline` on projects and products. (2) `packages/ui` gains static React components for the work pages, with tokens and stories. (3) The portfolio fetches experiences with dereferenced products and projects in one GROQ query, shapes them with pure, tested helpers in `src/lib/work.ts`, and renders three Astro pages; a Svelte island adds the kind filter.

**Tech Stack:** TanStack Start + zod (admin), React + Tailwind tokens + Storybook (ui), Astro static + Svelte 5 + GROQ (portfolio), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-22-portfolio-work-redesign-design.md`

## Global Constraints

- Merge order: PR #34 -> PR 1 (admin tagline) -> Marco enters and publishes content -> PR 2 (ui, may merge earlier) -> PR 3 (portfolio).
- Branches: PR 1 `feat/admin-tagline` from main after #34 merges. PR 2 continues on `feat/portfolio-work-redesign` (holds the design doc and this plan). PR 3 `feat/portfolio-work-pages` from main after PR 1 and PR 2 merge.
- NEVER commit without Marco's explicit instruction; the commit steps below run only once he has said to. Rebase onto main, never merge commits. Commit format `type(scope): description`. No Co-Authored-By lines or generated footers. PR body: Summary bullets + Test plan checklist. Never merge a PR.
- Design-system hard rule: every component and color lives in `packages/ui`; `apps/portfolio` imports from the `@mfranceschit/ui` barrel only, uses layout-only Tailwind, no hex/rgba.
- Never write a package version from memory. The portfolio's `vitest` devDependency copies the version range already in `apps/admin/package.json` (`^3.2.4`).
- Biome style: single quotes, trailing commas, 2-space indent, width 100, `import type`. Max 300 lines per file, one component per file, named function declarations for components.
- Do not run lint/format, `pnpm dev` or `pnpm build`. Verify with tests and typecheck.
- Field name is `tagline` (optional `localeString`, en/es/pt) on `project` and `product`. `summary` stays the long rich text on experience and product.
- Public site shows published documents only; experience highlights are not shown.
- Product pages exist only for products with 2+ projects, at `/[locale]/products/<slug>/`. Project pages stay at `/[locale]/projects/<slug>/`.
- Never mention "Kuibi"; the DevAccelerator role is "fractional CTO".

## Review Focus

- A product or project that is still a draft (weak reference resolves to null) must not render, and must not leave an empty panel or chapter behind.
- A project that belongs to no product must still build its `/projects/<slug>/` page, with no rail context and no crash.
- A product with no image and no project images renders its panel without a broken thumbnail.
- Missing `es`/`pt` text (tagline, role, summary) falls back to `en`, never shows empty or `undefined`.
- Kind filter: picking a kind hides rows, panels and chapters with no match; "All" restores everything; with JavaScript off, everything is visible.

---

## PR 1: Admin tagline

### Task 1: `tagline` on project and product

**Files:**
- Modify: `apps/admin/src/shared/schemas.ts` (`projectSchema`, `productSchema`)
- Modify: `apps/admin/src/shared/types.ts` (only if `Project`/`Product` are hand-written rather than inferred)
- Modify: `apps/admin/src/routes/projects/$id.tsx`, `apps/admin/src/routes/products/$id.tsx`
- Test: `apps/admin/src/shared/schemas.test.ts`

**Interfaces:**
- Produces: `tagline?: { en: string; es: string; pt: string }` on `project` and `product` documents in Sanity. PR 3 reads it as `tagline[$locale]` with an `en` fallback.

- [ ] **Step 1: Write the failing tests** in `schemas.test.ts`, reusing the file's existing valid project and product fixtures:

```ts
it('accepts a project with a tagline', () => {
  const tagline = { en: 'A shared library.', es: 'Una librería compartida.', pt: 'Uma biblioteca compartilhada.' };
  expect(projectSchema.parse({ ...validProject, tagline }).tagline).toEqual(tagline);
});
it('accepts a product with a tagline', () => {
  const tagline = { en: 'The platform behind Cyber Day.', es: '', pt: '' };
  expect(productSchema.parse({ ...validProduct, tagline }).tagline?.en).toBe('The platform behind Cyber Day.');
});
it('keeps tagline optional', () => {
  expect(projectSchema.parse(validProject).tagline).toBeUndefined();
});
```

- [ ] **Step 2: Run to see them fail**

Run: `cd apps/admin && npx vitest run src/shared/schemas.test.ts`
Expected: the two "accepts" tests FAIL (`tagline` stripped, `undefined`).

- [ ] **Step 3: Add `tagline: localeStringSchema.optional()`** to both schemas, and to `types.ts` if needed.

- [ ] **Step 4: Run to see them pass**

Run: `cd apps/admin && npx vitest run src/shared/schemas.test.ts`
Expected: PASS.

- [ ] **Step 5: Add the field to both editors.** In each form-level schema add `tagline` with the same no-default locale shape the editor already uses for other locale strings (the #34 editors use local shapes without defaults to keep the zodResolver types aligned). Render a `LocaleField` labelled "Tagline", with hint "One line shown on the portfolio", directly under the name field, wired with `useWatch` + `setValue(..., { shouldDirty: true })` as `apps/admin/CLAUDE.md` describes. Include `tagline` in the saved document only when any locale is non-empty. Keep each file at or under 300 lines; if the project editor goes over, move the tagline field into `features/work/TaglineField.tsx`.

- [ ] **Step 6: Verify**

Run: `cd apps/admin && npx tsc --noEmit && npx vitest run`
Expected: typecheck clean, all tests pass.

- [ ] **Step 7: Commit** (only on Marco's instruction)

```bash
git add apps/admin/src
git commit -m "feat(admin): add tagline to projects and products"
```

---

## PR 2: Work components in `packages/ui`

`packages/ui` has no test runner; each component is verified by `pnpm --filter @mfranceschit/ui typecheck` and a Storybook story. Components are static (no state), render on `[data-theme='dark']`, accept `className`, and pass through `data-*` attributes (the kind filter relies on them).

### Task 2: Tokens

**Files:**
- Modify: `packages/ui/src/styles/tokens.css` (the `[data-theme='dark']` block)

**Interfaces:**
- Produces: semantic tokens Tasks 3-5 use. Names below are the ones to add only if no existing token already carries the value; reuse existing ones (`--text-heading`, `--text-heading-strong`, `--text-body`, `--text-muted`, `--text-tertiary`, `--text-accent`, `--border-subtle`, `--surface-on-dark`) wherever they match.

- [ ] **Step 1: Map the canvas colors to tokens.** Canvas values and their role:
  - panel surface `rgba(14,23,51,0.72)`, panel border `rgba(255,255,255,0.10)`, row divider `rgba(255,255,255,0.08)` -> `--surface-panel`, `--border-panel`, `--border-divider`
  - hover: border `rgba(48,103,246,0.55)`, glow `0 0 34px rgba(48,103,246,.18)`, row background `rgba(48,103,246,0.10)` -> `--border-panel-hover`, `--shadow-glow-panel`, `--surface-row-hover`
  - kinds text `#9DB9FF` -> `--text-kind` (derive from the blue ramp if a step matches)
  - chip pressed: border `#3067F6`, background `rgba(48,103,246,0.28)` -> `--border-chip-pressed`, `--surface-chip-pressed`
  - current part underline `#AE2B53` -> `--border-current` pointing at the berry ramp step that matches
  Express rgba values with `color-mix` over ramp variables where the file already does that.

- [ ] **Step 2: Verify**

Run: `pnpm --filter @mfranceschit/ui typecheck`
Expected: clean (CSS-only change; this confirms nothing else broke).

- [ ] **Step 3: Commit** (only on Marco's instruction): `feat(ui): add tokens for the work pages`

### Task 3: `Breadcrumbs` and `FilterChips`

**Files:**
- Create: `packages/ui/src/components/Breadcrumbs/{Breadcrumbs.tsx,Breadcrumbs.stories.tsx,index.ts}`
- Create: `packages/ui/src/components/FilterChips/{FilterChips.tsx,FilterChips.stories.tsx,index.ts}`
- Modify: `packages/ui/src/components/index.ts`

**Interfaces:**
- Produces:
  - `Breadcrumbs({ items: Array<{ label: string; href?: string }>, label: string, className? })`: `<nav aria-label={label}>`; items with `href` are links (44px min height), the last item without `href` gets `aria-current="page"`; `/` separators are `aria-hidden`.
  - `FilterChips({ label: string, options: Array<{ value: string; label: string; count?: number; pressed?: boolean }>, className? })`: `<div role="group" aria-label={label}>` of `<button type="button" aria-pressed data-filter-value={value}>`. Pressed styling comes from `aria-pressed:` Tailwind variants so the island only flips the attribute.

- [ ] **Step 1: Write both components** per the recipe in `packages/ui/CLAUDE.md`, with the canvas's sizes (chips: 44px min height, 16px horizontal padding, 8px radius, 14px/500; count in tabular numerals at 75% opacity).
- [ ] **Step 2: Stories:** Breadcrumbs with 2 and 3 items; FilterChips with "All" pressed and with a kind pressed.
- [ ] **Step 3: Export** components and prop types from `components/index.ts`.
- [ ] **Step 4: Verify:** `pnpm --filter @mfranceschit/ui typecheck` -> clean.
- [ ] **Step 5: Commit** (only on Marco's instruction): `feat(ui): add Breadcrumbs and FilterChips`

### Task 4: Index pieces

**Files:**
- Create: `packages/ui/src/components/WorkChapter/…`, `ProductPanel/…`, `ProjectRow/…`, `ProductRow/…` (each with `.tsx`, `.stories.tsx`, `index.ts`)
- Modify: `packages/ui/src/components/index.ts`

**Interfaces:**
- Produces:
  - `WorkChapter({ company: string, role: string, period: string, summary?: string, children, className?, ...data })`: `<section>` grid `240px | 1fr`, gap 56px; left rail sticky at `top: 104px` from 821px up, stacked below; `<h2>` company. `children` are the product panels.
  - `ProductPanel({ name: string, client?: string, clientLabel: string, tagline?: string, thumbnail?: { src: string; alt: string }, href?: string, viewLabel: string, children, ...data })`: `<article>` with header (thumbnail 96x60 cover, `<h3>` name, "{clientLabel}: {client}", tagline, "View →" link with `aria-label={viewLabel}` when `href`), then `<ol>` of `children`.
  - `ProjectRow({ name: string, href: string, stack: string, kinds: string, ...data })`: `<li>` containing one full-row `<a>`; name and stack on the left, kinds on the right, wrapping under 821px.
  - `ProductRow({ name, client?, clientLabel, tagline?, thumbnail?, href, stack, kinds, ...data })`: the merged single-project row as an `<article>` whose whole body is one link.

- [ ] **Step 1: Write the four components** from the canvas artboard "A · Projects index, told by experience" (sizes: h2 22px/600, h3 19px/600, tagline 14.5px/1.6, stack 13px muted, kinds 13px `--text-kind`, panel radius 8px, row padding 13px 24px).
- [ ] **Step 2: Stories:** one chapter with a multi-project panel (Cyber, 5 rows) and a `ProductRow` (grupopatio.com); a panel with and without thumbnail and client.
- [ ] **Step 3: Export** from `components/index.ts`.
- [ ] **Step 4: Verify:** `pnpm --filter @mfranceschit/ui typecheck` -> clean.
- [ ] **Step 5: Commit** (only on Marco's instruction): `feat(ui): add work chapter, product panel and project rows`

### Task 5: Product and project page pieces

**Files:**
- Create: `packages/ui/src/components/BuildSteps/…`, `PartsNav/…`, `PartPager/…`, `FactList/…`
- Modify: `packages/ui/src/components/index.ts`

**Interfaces:**
- Produces:
  - `BuildSteps({ items: Array<{ name: string; href: string; kinds: string; tagline?: string; stack: string }> })`: numbered `<ol>` panel, numbers in `--text-accent`, each item one link.
  - `PartsNav({ title: string, items: Array<{ name: string; href: string; current?: boolean }> })`: `<nav aria-label={title}>` numbered list; current item `aria-current="page"`, bold, `--border-current` underline.
  - `PartPager({ previous?: { label: string; name: string; href: string }, next?: { label: string; name: string; href: string } })`: two panel links, previous left-aligned, next right-aligned; renders nothing when both are missing.
  - `FactList({ groups: Array<{ label: string; lines: string[] }> })`: the rail's "Made at" / "Client" blocks; first line of a group is emphasized.

- [ ] **Step 1: Write the four components** from the "Product · Cyber" and "Project · Cyber Web" artboards.
- [ ] **Step 2: Stories:** BuildSteps with the five Cyber parts; PartsNav with part 3 current; PartPager with both, only previous, only next; FactList with "Made at" and "Client".
- [ ] **Step 3: Export** from `components/index.ts`.
- [ ] **Step 4: Verify:** `pnpm --filter @mfranceschit/ui typecheck` -> clean.
- [ ] **Step 5: Commit** (only on Marco's instruction): `feat(ui): add build steps, parts nav, part pager and fact list`

---

## PR 3: Portfolio pages

### Task 6: Test setup and work helpers

**Files:**
- Modify: `apps/portfolio/package.json` (script `"test": "vitest run"`, devDependency `vitest` at admin's range)
- Create: `apps/portfolio/vitest.config.ts` (alias `@` -> `./src`, environment `node`)
- Create: `apps/portfolio/src/lib/work.ts`
- Test: `apps/portfolio/src/lib/work.test.ts`

**Interfaces:**
- Consumes: the `Work*` types from Task 7 (define them in `work.ts` now; Task 7 imports them into `sanity.ts`):

```ts
export type WorkProject = { _id: string; name: string; slug: string; tagline?: string; technologies: string[]; kinds: string[]; image?: string };
export type WorkProduct = { _id: string; name: string; slug: string; client?: string; url?: string; tagline?: string; summary: SanityBlock[]; image?: string; projects: WorkProject[] };
export type WorkExperience = { _id: string; company: string; role: string; startDate: string; endDate?: string; summary: SanityBlock[]; products: WorkProduct[] };
```

- Produces:
  - `pruneWork(raw: RawExperience[]): WorkExperience[]` where `RawExperience` is the same shape with `products: Array<RawProduct | null> | null` and `projects: Array<WorkProject | null> | null`.
  - `stackPreview(technologies: string[], max = 4): string`
  - `formatPeriod(startDate: string, endDate: string | undefined, locale: string, presentLabel: string): string`
  - `hasProductPage(product: WorkProduct): boolean`
  - `productThumbnail(product: WorkProduct): string | undefined`
  - `kindCounts(projects: WorkProject[]): Array<{ kind: string; count: number }>`
  - `findProduct(work: WorkExperience[], slug: string): { experience: WorkExperience; product: WorkProduct } | undefined`
  - `findProjectContext(work: WorkExperience[], slug: string): { experience: WorkExperience; product: WorkProduct; index: number; previous?: WorkProject; next?: WorkProject } | undefined`
  - `matchesKind(kinds: string[], kind: string): boolean`

- [ ] **Step 1: Add vitest** to `apps/portfolio/package.json` devDependencies with the range copied from `apps/admin/package.json`, the `test` script, and `vitest.config.ts`. Run `pnpm install` from the repo root.

- [ ] **Step 2: Write the failing tests** in `work.test.ts`:

```ts
const proj = (slug: string, extra: Partial<WorkProject> = {}): WorkProject => ({ _id: slug, name: slug, slug, technologies: [], kinds: ['Code'], ...extra });
const prod = (slug: string, projects: Array<WorkProject | null>, extra = {}) => ({ _id: slug, name: slug, slug, summary: [], projects, ...extra });
const exp = (company: string, products: unknown[]) => ({ _id: company, company, role: 'Dev', startDate: '2023-07-01', summary: [], products });

it('drops draft products and projects, then empty products and experiences', () => {
  const result = pruneWork([
    exp('SAGA', [prod('cyber', [proj('cyber-web'), null]), null, prod('empty', [null])]),
    exp('Ghost', [null]),
  ] as never);
  expect(result.map((e) => e.company)).toEqual(['SAGA']);
  expect(result[0].products.map((p) => p.slug)).toEqual(['cyber']);
  expect(result[0].products[0].projects.map((p) => p.slug)).toEqual(['cyber-web']);
});
it('treats null product and project lists as empty', () => {
  expect(pruneWork([exp('A', null as never), exp('B', [prod('x', null as never)])] as never)).toEqual([]);
});
it('previews the first four technologies and counts the rest', () => {
  expect(stackPreview(['A', 'B', 'C', 'D', 'E', 'F'])).toBe('A · B · C · D +2');
  expect(stackPreview(['A', 'B'])).toBe('A · B');
});
it('formats a period with a present label', () => {
  expect(formatPeriod('2023-07-01', '2025-12-31', 'en', 'Present')).toBe('Jul 2023 – Dec 2025');
  expect(formatPeriod('2026-01-01', undefined, 'en', 'Present')).toBe('Jan 2026 – Present');
  expect(formatPeriod('2026-01-01', '', 'es', 'Actualidad')).toMatch(/2026 – Actualidad$/);
});
it('gives a product page only to products with two or more projects', () => {
  expect(hasProductPage(prod('a', [proj('x')]) as never)).toBe(false);
  expect(hasProductPage(prod('b', [proj('x'), proj('y')]) as never)).toBe(true);
});
it('falls back to the first project image that exists for the thumbnail', () => {
  expect(productThumbnail(prod('a', [proj('x'), proj('y', { image: 'y.png' })], { image: 'a.png' }) as never)).toBe('a.png');
  expect(productThumbnail(prod('a', [proj('x'), proj('y', { image: 'y.png' })]) as never)).toBe('y.png');
  expect(productThumbnail(prod('a', [proj('x')]) as never)).toBeUndefined();
});
it('counts kinds in the fixed order, skipping kinds with no projects', () => {
  expect(kindCounts([proj('a', { kinds: ['Infrastructure', 'Code'] }), proj('b', { kinds: ['Code'] })]))
    .toEqual([{ kind: 'Code', count: 2 }, { kind: 'Infrastructure', count: 1 }]);
});
it('finds a project with its product, position and neighbours', () => {
  const work = pruneWork([exp('SAGA', [prod('cyber', [proj('app'), proj('core'), proj('web')])])] as never);
  const ctx = findProjectContext(work, 'core');
  expect(ctx?.product.slug).toBe('cyber');
  expect(ctx?.index).toBe(1);
  expect([ctx?.previous?.slug, ctx?.next?.slug]).toEqual(['app', 'web']);
  expect(findProjectContext(work, 'app')?.previous).toBeUndefined();
  expect(findProjectContext(work, 'nowhere')).toBeUndefined();
});
it('finds a product by slug', () => {
  const work = pruneWork([exp('SAGA', [prod('cyber', [proj('app')])])] as never);
  expect(findProduct(work, 'cyber')?.experience.company).toBe('SAGA');
  expect(findProduct(work, 'nope')).toBeUndefined();
});
it('matches every kind for All', () => {
  expect(matchesKind(['Code'], 'All')).toBe(true);
  expect(matchesKind(['Code'], 'Data')).toBe(false);
});
```

- [ ] **Step 3: Run to see them fail**

Run: `cd apps/portfolio && npx vitest run src/lib/work.test.ts`
Expected: FAIL, the exports do not exist.

- [ ] **Step 4: Implement `work.ts`.** Kind order: `['Code', 'Infrastructure', 'Data', 'Documentation', 'Process', 'Teaching']`. `formatPeriod` uses `Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })`, joined with ` – `; an empty or missing end date gives `presentLabel`. `SanityBlock` is imported as a type from `@/lib/sanity`.

- [ ] **Step 5: Run to see them pass**

Run: `cd apps/portfolio && npx vitest run`
Expected: PASS.

- [ ] **Step 6: Commit** (only on Marco's instruction): `test(portfolio): add vitest and work helpers`

### Task 7: Queries

**Files:**
- Modify: `apps/portfolio/src/lib/sanity.ts`

**Interfaces:**
- Consumes: `pruneWork`, `WorkExperience` from Task 6.
- Produces:
  - `getWork(locale = 'en'): Promise<WorkExperience[]>`
  - `ProjectDetail` gains `kinds: string[]` and `tagline?: string`; `getProject` returns them.

- [ ] **Step 1: Write `getWork`.** One query, passed through `pruneWork`:

```groq
*[_type == "experience"] | order(startDate desc){
  _id, company, startDate, endDate,
  "role": coalesce(role[$locale], role.en),
  "summary": coalesce(summary[$locale], summary.en),
  "products": products[]->{
    _id, name, "slug": slug.current, client, url,
    "tagline": coalesce(tagline[$locale], tagline.en),
    "summary": coalesce(summary[$locale], summary.en),
    "image": image.asset->url,
    "projects": projects[]->{
      _id, name, "slug": slug.current, technologies,
      "kinds": coalesce(kinds, []),
      "tagline": coalesce(tagline[$locale], tagline.en),
      "image": image.asset->url
    }
  }
}
```

The client already reads published documents only (no token, `useCdn: false`), so weak references to drafts come back `null`; `pruneWork` drops them. An empty-string tagline should become `undefined` (do it in `pruneWork` or with `select()`; the Task 6 tests do not cover it, so add a test case for it there if you put it in `pruneWork`).

- [ ] **Step 2: Extend `getProject`** with `"kinds": coalesce(kinds, [])` and `"tagline": coalesce(tagline[$locale], tagline.en)`, and `ProjectDetail` with the two fields.

- [ ] **Step 3: Verify**

Run: `cd apps/portfolio && npx astro check && npx vitest run`
Expected: no type errors, tests pass.

- [ ] **Step 4: Commit** (only on Marco's instruction): `feat(portfolio): query experiences with their products and projects`

### Task 8: Strings

**Files:**
- Modify: `apps/portfolio/src/i18n/ui.ts`

- [ ] **Step 1: Add these keys to `en`, `es` and `pt`:**

| key | en | es | pt |
|---|---|---|---|
| `projects.intro` | Where I worked, what we shipped there, and how each part was made. | Dónde trabajé, qué lanzamos allí y cómo se hizo cada parte. | Onde trabalhei, o que lançamos lá e como cada parte foi feita. |
| `projects.filterLabel` | Filter by kind of work | Filtrar por tipo de trabajo | Filtrar por tipo de trabalho |
| `projects.all` | All | Todos | Todos |
| `projects.present` | Present | Actualidad | Atual |
| `projects.client` | Client | Cliente | Cliente |
| `projects.madeAt` | Made at | Hecho en | Feito em |
| `projects.howItWasMade` | How it was made | Cómo se hizo | Como foi feito |
| `projects.partsOf` | Parts of {product} | Partes de {product} | Partes de {product} |
| `projects.previousPart` | Previous part | Parte anterior | Parte anterior |
| `projects.nextPart` | Next part | Parte siguiente | Próxima parte |
| `projects.viewProduct` | View {product} | Ver {product} | Ver {product} |
| `projects.breadcrumb` | Breadcrumb | Ruta de navegación | Trilha de navegação |
| `projects.liveSite` | Live site | Sitio en vivo | Site ao vivo |
| `kind.Code` … `kind.Teaching` | Code, Infrastructure, Data, Documentation, Process, Teaching | Código, Infraestructura, Datos, Documentación, Procesos, Docencia | Código, Infraestrutura, Dados, Documentação, Processos, Ensino |

`{product}` is replaced with `.replace('{product}', name)` at the call site.

- [ ] **Step 2: Verify:** `cd apps/portfolio && npx astro check` -> clean.
- [ ] **Step 3: Commit** (only on Marco's instruction): `feat(portfolio): add strings for the work pages`

### Task 9: Kind filter island

**Files:**
- Create: `apps/portfolio/src/components/islands/KindFilter.svelte`

**Interfaces:**
- Consumes: `matchesKind` from Task 6; the markup contract from Task 10: chip buttons carry `data-filter-value`; every row carries `data-kinds="Code Infrastructure"` (space-separated); every panel carries `data-work-product`; every chapter carries `data-work-chapter`.
- Produces: an island that renders no markup.

- [ ] **Step 1: Write the island.** On mount it listens for clicks on `[data-filter-value]`, sets `aria-pressed` on the chips, sets `hidden` on each `[data-kinds]` row that does not match (via `matchesKind`), then on each `[data-work-product]` with no visible row and each `[data-work-chapter]` with no visible panel. "All" clears every `hidden` it set. It never hides anything before the first click, so the page is complete without JavaScript.
- [ ] **Step 2: Verify:** `cd apps/portfolio && npx astro check` -> clean. (Behaviour is checked by hand in PR 3's test plan; the matching rule is covered by the `matchesKind` test.)
- [ ] **Step 3: Commit** (only on Marco's instruction): `feat(portfolio): add the kind filter island`

### Task 10: Projects index

**Files:**
- Modify: `apps/portfolio/src/pages/[locale]/projects/index.astro`

**Interfaces:**
- Consumes: `getWork`; `stackPreview`, `formatPeriod`, `hasProductPage`, `productThumbnail`, `kindCounts` (Task 6); `WorkChapter`, `ProductPanel`, `ProjectRow`, `ProductRow`, `FilterChips` (PR 2); `KindFilter` (Task 9).

- [ ] **Step 1: Rewrite the page.** Heading `projects.title`, intro `projects.intro`, `FilterChips` with "All" (pressed, total count) plus `kindCounts` over every project, translated with `kind.*`. Then one `WorkChapter` per experience (`data-work-chapter`), with `formatPeriod(…, t('projects.present'))` and the summary as `renderBlocks(summary).join(' ')`. Per product: `hasProductPage` -> `ProductPanel` (`data-work-product`, `href` to `tp('/products/<slug>')`, thumbnail from `productThumbnail` with the product name as alt) holding one `ProjectRow` per project (`href` `tp('/projects/<slug>')`, `stack` from `stackPreview`, kinds translated and joined with ` · `, `data-kinds` with the untranslated kinds); otherwise `ProductRow` linking to its only project, carrying both `data-work-product` and `data-kinds` (give `ProductRow` a wrapping element or pass both attributes, so the island treats it as a panel with one row). Mount `<KindFilter client:idle />`.
- [ ] **Step 2: Verify:** `cd apps/portfolio && npx astro check && npx vitest run` -> clean.
- [ ] **Step 3: Commit** (only on Marco's instruction): `feat(portfolio): tell the projects index by experience`

### Task 11: Product page

**Files:**
- Create: `apps/portfolio/src/pages/[locale]/products/[slug].astro`

**Interfaces:**
- Consumes: `getWork`, `findProduct`, `hasProductPage`, `formatPeriod`, `stackPreview`, `renderBlocks`; `Breadcrumbs`, `FactList`, `BuildSteps`, `Button` (PR 2 and existing).

- [ ] **Step 1: `getStaticPaths`:** `getWork('en')`, every product where `hasProductPage`, crossed with `locales`.
- [ ] **Step 2: The page:** `getWork(locale)` then `findProduct`. Breadcrumbs: Projects -> product (current). Rail `FactList`: `projects.madeAt` with company, role, period; `projects.client` with client when set. Main: `<h1>` name, tagline, image (product image, or the existing monogram fallback block from `[slug].astro`), summary paragraphs, `Button` "↗ {url host}" when `url` is set, then `<h2>` `projects.howItWasMade` and `BuildSteps` over the projects in order. Two-column layout from 821px up, rail after the main content below that (as the canvas's `mf-after`).
- [ ] **Step 3: Verify:** `cd apps/portfolio && npx astro check` -> clean.
- [ ] **Step 4: Commit** (only on Marco's instruction): `feat(portfolio): add product pages`

### Task 12: Project page

**Files:**
- Modify: `apps/portfolio/src/pages/[locale]/projects/[slug].astro`

**Interfaces:**
- Consumes: `getProject` (extended), `getWork`, `findProjectContext`, `hasProductPage`; `Breadcrumbs`, `FactList`, `PartsNav`, `PartPager`.

- [ ] **Step 1: Keep `getStaticPaths` as it is** (every project, every locale).
- [ ] **Step 2: Add the context.** `findProjectContext(await getWork(locale), slug)`:
  - No context: the page renders as today, with breadcrumbs Projects -> project and kinds under the title when present.
  - Context, `hasProductPage(product)`: breadcrumbs Projects -> product (`tp('/products/<slug>')`) -> project; rail `FactList` (made at) + `PartsNav` titled `projects.partsOf` with the current part marked; `PartPager` from `previous`/`next` at the end.
  - Context, single-project product: breadcrumbs Projects -> project; rail `FactList` with made at, plus client and the product tagline.
  - Kinds under the `<h1>`, translated and joined with ` · `. The description, technologies and links stay as today, laid out in the main column. The "Live site" label comes from `projects.liveSite`.
- [ ] **Step 3: Verify:** `cd apps/portfolio && npx astro check && npx vitest run` -> clean.
- [ ] **Step 4: Commit** (only on Marco's instruction): `feat(portfolio): show product context on project pages`

### PR 3 test plan (for the PR body)

- [ ] `/en/projects/` shows the six experiences newest first, with the multi-project products as panels and the rest as single rows
- [ ] Each kind filter hides non-matching rows, panels and chapters; All restores them; with JavaScript off everything shows
- [ ] `/en/products/cyber/` lists the five parts in order; single-project products have no product page
- [ ] `/en/projects/cyber-web/` shows the Cyber breadcrumb, parts list and previous/next; `/en/projects/operations-iq/` shows made-at, client and tagline
- [ ] `/es/` and `/pt/` versions show translated labels and fall back to English content where a translation is missing
- [ ] Phone width: rails stack, rows wrap, nothing overflows
