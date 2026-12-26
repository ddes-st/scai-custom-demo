# Domain Glossary

## Page architecture

- **Page Architecture** (`docs/ai/catalog/page-architecture.yaml`) — Source of truth for property profiles, capability packs, metadata interfaces, listing contracts, presentation rules, and current site profiles. Skills read this file before creating pages.

- **Site Page** — Display name of the shared route template whose item name stays `Blank Page Template` (`cebd0936-6b37-42b5-b169-369bb1c3c06a`). Every page type inherits Site Page. It carries Title, Content, navigation, sitemap, Page Design, SxaTags, JSS `baseMetadata*` / `baseOg*` fields, and the enterprise metadata interfaces.

- **Property profile** — The kind of digital property a site is: `shared`, `corporate`, `brand`, `campaign`, `localized`, `brochure`, `shop`, `portal-brand`, `portal-partner`, `portal-employee`, `portal-customer`, or `app`. Catalogued on each site in `authoring/setup/catalog.json`.

- **Capability pack** — A named set of page types a site may insert. Examples: `foundation`, `editorial`, `campaign`, `brand`, `product-catalog`, `support`, `knowledge-base`, `investors`, `content-library`, `portal`.

- **Home / Listing / Detail** — Area pattern. The Home type is the section landing, the Listing type is a category or filtered list, and the Detail type is one item. Home pages use the area Home type. Category pages use the Listing type. Detail pages use the Detail type.

## Page Types

- **Article Page Template** — A Sitecore route template that inherits from Site Page and adds article-specific fields (content, image, author, publication date, key takeaways, read time). Components placed on article pages read from these route fields (context components), not from datasources. Contrast with regular pages where components use datasource items.

- **Article Home / Article Listing Page** — Editorial section landing and category listing. Parent path `/Home/Articles`.

- **Landing Page** — Campaign / ABM route template that inherits from Site Page. Instances live under `/Home/Landing Pages`.

- **Brand Page** — Brand detail route template that inherits from Site Page. Instances live under `/Home/Brands`.

- **Product Home / Product Listing Page / Product Page** — Public catalog triad. No cart, checkout, payment, or inventory fields. On `sodexo-group` / `global` the area is named Services at `/Home/Services`.

- **Support Home / Support Listing Page / Support Article** — Support triad at `/Home/Support`.

- **Knowledge Base Home / Knowledge Base Listing Page / Knowledge Base Article** — Knowledge-base triad at `/Home/Knowledge Base`.

- **Investor Home** — Investors area landing at `/Home/Investors`, with Financial Calendar, Results, and Documents listings. Investor documents may reference Content Hub files through `LibraryId`. Content Hub remains the generic media and document library.

- **Content Hub / Content Detail** — Media or document library search experience and one asset or document from that library. Default path `/Home/Library`.

- **Search Results Page** — Dedicated search results route at `/Home/SearchResults`. Hosts the SearchResults component.

- **Error 404 Page / Error 500 Page** — Dedicated error route templates. JSS Settings `Error404Page` and `Error500Page` point at the content items.

- **Redirect Page** — Owns one URL. Fields: RedirectType, RedirectTarget, PreserveQueryString, RedirectActive, RedirectNotes. Settings Redirects maps stay for bulk and pattern redirects.

- **Canonical SEO fields** — Live JSS names: `baseMetadataTitle`, `baseMetadataDescription`, `baseMetadataKeywords`, `baseMetadataAuthor`, `baseOgTitle`, `baseOgDescription`, `baseOgImage`, `baseOgType`.

## Content Models

- **Context Component** — A rendering that reads from route/page fields rather than a datasource item. Cannot be reused across pages via datasource selection. Tightly coupled to the page template that defines its fields. Examples: ArticleHero, ArticleBody.

- **Datasource Component** — A rendering backed by a datasource item (simple or list). Reusable across any page by selecting a datasource. Examples: HeroBanner, CTABanner, FeatureCardsGrid.

- **Person** — A shared data template representing an individual (author, expert, team member). Fields: first name, last name, job title, profile image, bio, LinkedIn link. Referenced by article pages via a Droptree field. Reusable across articles, testimonials, team pages.

## Presentation

- **Partial Design** — An XM Cloud mechanism for pre-placing components on pages. The Article Layout partial design places ArticleHero and ArticleBody in `headless-main`, so new article pages start with those components already wired up.

- **TemplatesMapping** — Source of truth for which Page Design a template uses on a site. Shared standard values do not store a site Page Design ID.

- **Variant** — A named export in a component's TSX file that provides an alternate visual layout for the same data. Matched to a Variant Definition item in Sitecore. Example: ArticleHero has Default, Minimal, and SplitImage variants.

## Content Tree

- **Articles Parent Page** — Article Home at `/Home/Articles/` with insert options for Article Listing Page and Article Page. Provides clean URL structure: `/articles/my-first-article`.

- **Landing Pages Parent** — Landing Home at `/Home/Landing Pages` with insert options for Landing Listing Page and Landing Page.

- **Services Parent** — On `sodexo-group` / `global`, Product Home at `/Home/Services`. Phase 4 creates this tree.

- **Investors Parent** — On `sodexo-group` / `global`, Investor Home at `/Home/Investors`. Phase 4 creates this tree.

## Search

- **SearchResults** — The full search page component (`src/components/uiim/search/SearchResults.tsx`): instant-filtering input (local state + debounce, no server round-trips), cards with title / HTML-stripped snippet / date / image / link, pagination, and shareable `?q=`/`?page=` URLs mirrored write-only via `history.replaceState`. Configured by a minimal datasource item (index GUID + attribute mappings). Placed on the Search Results Page.

- **SearchCollection** — A zero-input, index-driven content strip ("Latest Articles") that queries the index in browse mode (empty keyphrase) sorted by a configurable attribute, capped at MaxItems, with an authorable heading. Auto-updates as content publishes — search as content infrastructure.

- **SearchTypeahead** — A compact suggest box: debounced title suggestions in a keyboard-navigable dropdown; Enter or "See all results" navigates to the results page carrying the query in `?q=`, where SearchResults picks it up. Born page-scoped; promoted to the global header manually in Page Builder.

- **search-ui foundation** (`src/lib/search-ui/`) — Shared helpers behind all three search components: guarded dictionary labels (missing key → English fallback, never MISSING_MESSAGE), HTML stripping, date formatting, debouncing, write-only URL mirroring, search analytics events, and a `navigateTo` seam for testable navigation. See `docs/adr/0006-search-three-component-rebuild.md`.

- **SearchExperience / SearchExperienceV2 (superseded)** — The OOTB starter-kit component (JSON-blob config) and its template-fields successor. Superseded by the three components above and removed from all pages; code retained as historical reference. ADR trail: 0003 → 0004 → 0006.

- **Search Configuration Manager** — A SitecoreAI Marketplace app for managing search indexes: creating sources, inspecting index attributes, and (for ticket #49) adding a URL attribute. Where an SE finds the index GUID that every search datasource item needs.

- **Search Source / Index** — An indexed content source in SitecoreAI that the search components query. Created and configured by the SE in the SitecoreAI UI as part of demo setup; reflects published content only.

## Media

- **SmartMedia** — A drop-in wrapper around `ContentSdkImage` that auto-detects whether a Sitecore Image field carries an image asset or a video asset (via Content Hub `dam-content-type='video'` or file-extension fallback) and renders `<ContentSdkImage>` or `<video>` accordingly. Scoped to five video-capable surfaces only — HeroBanner, HeroBannerCarousel (main slide), CTABanner (WithImage), FeatureHighlight, ArticleHero (background). Other surfaces stay on `ContentSdkImage` to keep icons/avatars/logos from accidentally authoring autoplay videos. Reads `isEditing` internally via `useSitecore()`, respects `prefers-reduced-motion`, suppresses autoplay in Experience Editor. See `docs/adr/0005-smartmedia-for-video-capable-surfaces.md`.

## Catalogs

- **Component Registry** (`component-registry.yaml`) — Machine-readable index of datasource-based homepage components used by the Site Analyzer in the demo builder pipeline.

- **Page Architecture** (`page-architecture.yaml`) — Property profiles, capability packs, metadata, listing contracts, presentation rules, and current site profiles.

- **Page Template Registry** (`page-template-registry.yaml`) — Machine-readable index of page types, fields, context components, and content-tree parents. Separate from the component registry because page types define data models, not droppable homepage sections.

- **Capabilities Registry** (`capabilities-registry.yaml`) — Machine-readable index of cross-cutting platform features (search, error pages, content library, redirects) that SEs enable manually. Separate from the component registry (visual homepage sections) and page template registry (page types).

- **Site catalog** (`authoring/setup/catalog.json`) — Brands, collections, sites, `propertyKind`, `market`, and `capabilityPacks`. `tools/setup-catalog.mjs` prints those fields for setup runs.
