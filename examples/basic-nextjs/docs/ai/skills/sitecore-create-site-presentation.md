# Sitecore create site presentation

Use this skill when creating or updating Page Designs, Partial Designs, and TemplatesMapping for a site.

## Trigger hints
Use this skill when:
- the user wants Header, Footer, or a type-specific layout wired for a site
- a page-type skill has created a template and needs presentation
- the user says "page design", "partial design", "templates mapping", or "site presentation"
- Search Results, Error, Redirect, or an area Home / Listing / Detail type needs a Page Design

## Do not use this skill when
- the request is only a datasource component (use the component skills)
- the request is only a page template with no presentation change (use `sitecore-create-page-template`)

---

## Load first
- `docs/ai/config/project.yaml`
- `docs/ai/catalog/page-architecture.yaml`
- `docs/ai/catalog/page-template-registry.yaml`
- `docs/ai/manifests/sitecore-manifest.yaml`
- `docs/ai/skills/sitecore-maintain-manifest.md`
- `docs/ai/reference/sitecore-marketer-mcp-reference.md`

---

## Rules
- TemplatesMapping is the source of truth for which Page Design a template uses on a site.
- Shared standard values do not store a site Page Design ID.
- Every site Page Design includes the required partials Header and Footer unless the architecture says otherwise.
- The default Page Design is named Default and uses Header and Footer.
- Type-specific layouts come from `page-architecture.yaml` → `presentation.layoutPartials`.
- A site may present only the page types in its `capabilityPacks`.

---

## Required workflow

1. Read `project.yaml`, `page-architecture.yaml`, and the site profile in `authoring/setup/catalog.json`.
2. Resolve `/sitecore/content/<siteCollection>/<siteName>/Presentation`.
3. Ensure Partial Designs exist:
   - Header
   - Footer
   - Default layout partials required by the site packs
   - Type-specific layout partials from the registry (`Article Layout`, `Landing Page Layout`, `Brand Page Layout`, and later pack layouts)
4. Ensure Page Designs exist:
   - Default → Header + Footer
   - One Page Design per mapped page type that needs a layout partial, including Header, the layout partial, and Footer
5. Update TemplatesMapping on Presentation so each allowed page type points at its Page Design.
6. Do not write a Page Design ID onto shared `__Standard Values`.
7. Record item IDs in the manifest.

---

## Verification checklist
- [ ] Header and Footer partials exist
- [ ] Default Page Design uses Header and Footer
- [ ] TemplatesMapping lists every page type the site may insert
- [ ] Shared standard values do not store a site Page Design ID
- [ ] Manifest updated

---

## Output format
Before implementation:
1. site and capability packs
2. partials and page designs to create or reuse
3. mapping plan

After implementation:
1. items created or updated with IDs
2. mapping result
3. verification results
