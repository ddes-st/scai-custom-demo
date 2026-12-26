# Sitecore validate page architecture

Use this skill to check page templates, site profiles, metadata, listing contracts, and presentation against `docs/ai/catalog/page-architecture.yaml`.

## Trigger hints
Use this skill when:
- the user asks to validate page architecture, page templates, packs, or presentation
- a page-type, presentation, or content-generation task finishes
- catalog, seed, or registry files changed
- the user says "check page architecture", "validate page templates", or "does this site follow the packs"

---

## Load first
- `docs/ai/config/project.yaml`
- `docs/ai/catalog/page-architecture.yaml`
- `docs/ai/catalog/page-template-registry.yaml`
- `docs/ai/catalog/capabilities-registry.yaml`
- `authoring/setup/catalog.json`
- `docs/ai/manifests/sitecore-manifest.yaml`

---

## Checks

1. **Contract files parse** — `page-architecture.yaml`, `page-template-registry.yaml`, `capabilities-registry.yaml`, `project.yaml`, and `catalog.json`.
2. **Site Page** — item name remains `Blank Page Template`, ID `cebd0936-6b37-42b5-b169-369bb1c3c06a`, path `/sitecore/templates/Project/core/Blank Page Template`.
3. **Catalog alignment** — every catalog site has `propertyKind`, `market`, and `capabilityPacks` matching `page-architecture.yaml` → `sites`.
4. **Pack membership** — each catalog pack exists in `capabilityPacks`. Each pack page type exists in the registry.
5. **Inheritance** — registry page types inherit `site-page` except Site Page itself, which inherits `jss-base-page`.
6. **Canonical SEO** — registry inherited fields use `baseMetadata*` and `baseOg*`, not `metadataTitle` / `ogTitle`.
7. **Areas** — Home / Listing / Detail names match `page-architecture.yaml` → `areas`. On `sodexo-group` / `global`, product catalog is Services at `/Home/Services` and Investors is at `/Home/Investors`.
8. **No ecommerce on public catalog** — Product Home, Product Listing Page, and Product Page carry no cart, checkout, payment, or inventory fields.
9. **Foundation pages** — Search Results Page, Error 404 Page, Error 500 Page, and Redirect Page are in the registry and in the foundation pack.
10. **Presentation** — `mappingSourceOfTruth` is true and `storePageDesignOnSharedStandardValues` is false.
11. **Retired aliases** — Modern Recipe Page, WSA Homepage, Blog Category, Blog Article, and Suporte are listed with replacements.
12. **Live Sitecore** — when MCP or Authoring GraphQL is available, confirm templates, insert options, TemplatesMapping, and Settings error pointers. When live access is unavailable, report the file-level result and list the live checks still pending.

---

## Output format

```
Page architecture validation
- files: pass|fail
- catalog sites: pass|fail
- packs and registry: pass|fail
- global Services / Investors: pass|fail
- live Sitecore: pass|fail|skipped
Issues:
- ...
```

Stop content generation when a required check fails.
