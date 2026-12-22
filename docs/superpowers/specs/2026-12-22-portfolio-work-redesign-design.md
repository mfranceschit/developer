# Portfolio work section redesign

Date: 2026-12-22
Design canvas: https://claude.ai/artifact/JGBMsmYzA8LcWJ3fXmZbVr (artboards "A · Projects index, told by experience", "Product · Cyber", "Project · Cyber Web" and their phone versions)
Builds on: `docs/superpowers/specs/2026-12-22-work-experience-products-design.md` (PR #34)

## Intent

The portfolio should tell the story of the work: where Marco worked, what was shipped there, and how
each part was made. PR #34 gave the admin the Experience -> Product -> Project structure. This work
shows that structure on developer.mfranceschit.com.

## Goals

- `/[locale]/projects/` becomes design A: one chapter per experience, newest first, each listing its
  products and their projects, with a kind filter.
- New `/[locale]/products/<slug>/` page for products with two or more projects.
- `/[locale]/projects/<slug>/` keeps its URL and gains the product context (parts list, previous/next,
  or the product's client and tagline).
- A one-line `tagline` on projects and products, editable in the admin.

## Non-goals

- The home page and its existing data stay as they are.
- Experience highlights on the public site, for now.
- No separate Experience page yet. Experiences without projects (TRASCEND, Lourtec) are left off; Marco
  will add them to the story later.
- No product page for single-project products.

## Anti-goals

- The public site must never show a draft product or project, or an empty projects index.
- No bespoke markup or hex values in `apps/portfolio` (design-system hard rule).

## Decisions

Made by Marco:

- Index layout: design A (by experience), not B (product grid).
- Single-project products have no product page; their row links straight to the project.
- Field name `tagline`: optional `localeString` (en/es/pt), on `project` and `product`. `summary` stays
  the long rich text on experience and product; project keeps `description`.
- Build as three PRs (approach A below), merged in the order given under Delivery.
- The 14 product/project associations in the canvas's `work-data.js` are correct (checked against
  LinkedIn). They are the content to enter in the admin.

Proposed by Claude and accepted with the design:

- Product pages live at `/[locale]/products/<slug>/`, because product and project slugs collide
  (product AutoCloud and project `autocloud`).
- Each product panel on the index shows a small thumbnail from the product image (from design B),
  falling back to the first project's image when the product has none (Marco's call).
- Index chapter: company, role, period on a left rail (sticky on desktop, stacked on phone); then the
  experience summary and product panels. Experience highlights are not shown yet (Marco's call; the
  canvas's "Beyond the projects" block is left out).
- Product panel (two or more projects): thumbnail, name, "Client: …" when set, tagline, "View →" to the
  product page, then one row per project with name, the first 4 technologies plus "+N", and kinds.
  Single-project product: one merged row with product name, client, tagline, stack and kinds, linking
  to the project.
- Kind filter: buttons for All plus each kind that has at least one project, with counts. When a kind
  is picked, products and chapters with no matching project hide. Built as a small
  Svelte island over the static markup, so the page works without JavaScript (everything shown).
- Product page: left rail "Made at" (company, role, period) and "Client"; main column with name,
  tagline, image, summary, a link to the product `url` when set, then "How it was made": projects
  numbered in the product's order, each with name, kinds, tagline (when set) and stack.
- Project page: breadcrumbs (Projects / Product / Project, the middle crumb only when the product has a
  page); kinds under the title; image; the full description; technologies; links. A project in a
  multi-project product gets a "Parts of <product>" list on the rail and previous/next links. A project
  in a single-project product shows "Made at" and the product's client and tagline on the rail instead.
  A project with no product renders as today with no rail context.

## Approaches considered

- **A. Three PRs (chosen).** Admin field, then UI components, then portfolio pages. Small reviews, and
  content entry overlaps with UI work. Costs three review rounds.
- **B. One PR.** One review, but large, spans three packages, and the admin field could not ship until
  the content existed, while the content needs the field.
- **C. Portfolio first, with an "Other projects" fallback.** Live sooner, but shows a half-told story and
  leaves fallback code to remove.

## Delivery

1. **PR #34** merges first (all of this builds on its schemas).
2. **Admin `tagline`** (branch from #34's result on main):
   - `tagline: localeStringSchema.optional()` on `projectSchema` and `productSchema`; a `LocaleField` in
     both editors; tests in `schemas.test.ts`.
   - There is no Sanity Studio schema in this repo (the admin replaced the Studio), so the admin's zod
     schema is the only place the field is declared.
   - After merge, Marco enters and publishes the Experience, Product and tagline content.
3. **`packages/ui`**, independent, can merge any time before 4:
   - Components (names are the builder's call): experience chapter with rail, product panel, project
     row, merged single-project row, numbered "how it was made" list, parts list, previous/next pair,
     breadcrumb, kind filter buttons. Each with a Storybook story, light on props (plain strings, hrefs,
     arrays), no Sanity types.
   - Every color as a `--mf-*` token. Most canvas colors map to the existing palette (Bellwether Blue
     accent, Very Berry numbers and current-part underline); add tokens only for what has no match.
4. **Portfolio** merges last, once 2 and 3 are on main and the content is published:
   - New GROQ in `src/lib/sanity.ts`: experiences ordered by `startDate desc`, with
     `products[]->{…, projects[]->{…}}` dereferenced. Weak references to unpublished documents come
     back null in the published perspective: drop null products and projects, then drop products with
     no projects and experiences with no products.
   - `getProducts` for static paths of products with two or more projects; product and project lookups
     for the detail pages, including the owning product and experience for a project.
   - Existing `getProjects`/`getProject` keep their names and URLs; `getProject` gains `kinds`,
     `tagline` and its owning product and experience. `[slug].astro` keeps generating every project.
   - Locale handling as today (`en` fallback for `localeString`/`localeContent`); new UI strings in the
     i18n dictionaries for en/es/pt ("How it was made", "Parts of", "Made at",
     "Client", "Previous part", "Next part", kind labels).

## Constraints

- Root and package `CLAUDE.md` rules: Biome style, 300-line files, one component per file, no commits
  without Marco's instruction, rebase onto main.
- Sanity shapes must stay compatible with `apps/portfolio` queries; the only shape change is the new
  optional `tagline`.
- Pages are static (Astro); the kind filter is the only island.
- Touch targets 44px, text contrast 4.5:1, phone layouts as in the canvas's phone artboards.

## Left to the builder

- Component names, file split and props in `packages/ui`.
- Exact GROQ projections and helper names.
- How the island reads the kinds (data attributes on rows are fine).
- Thumbnail size and crop on the index.
