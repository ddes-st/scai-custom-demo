# Site builder plan

Recorded 2026-12-21. Address this after the current seed and portal setup work.

The demo builder today rebuilds one homepage from a screenshot and an optional URL. A like-for-like site needs a site plan: information architecture, page templates, page designs, partial designs, navigation, and one assembled page per key template.

## Goal

Create a complete integrated site from either:

- a live site, or
- one pixel-perfect screenshot per key page template that composes the site.

## What already works

- Homepage pipeline: `sitecore-build-demo`, theme extraction, site analyzer, content extractor, datasource fill, custom variants, Home assembly.
- Library page types: Article, Landing, Brand, with templates and presentation items on `group/sodexo`.
- Sodexo presentation model: Page Design lists Header, layout, and Footer partials; `TemplatesMapping` assigns each page template to a design.

## Critical gaps

1. Scope stops at Home. Scrapers, the analyzer, and assembly all take one page.
2. A set of page-template screenshots has no owner. `docs/ai/designs/` is for one component image.
3. Page types are not part of demo creation. The pipeline never classifies a URL as article, listing, or campaign.
4. Landing and Brand are fixed Sodexo/ABM shapes.
5. Header and footer wiring is still a manual Pages step.
6. Extracted links are not rewritten onto the new Sitecore tree.
7. There is no site crawl, sitemap, or nav inventory.

## Page Templates and Partial Designs

These exist, and they are not managed as one system.

- Live model: Partial Designs + Page Designs + `TemplatesMapping`.
- Demo builder assumes Home already has the Default design.
- Article and Landing skills still say to set `Partial Designs` on template `__Standard Values`. The working association is Page Design → Partial Designs, plus `TemplatesMapping`.
- Landing presentation is still `pendingManual` in the manifest.
- There is no Brand page-type skill.
- There is no skill that creates Header and Footer partials from the client chrome.
- There is no check that `TemplatesMapping` survived seed or Channels creation.

## Work to do later

1. Add a site orchestrator above `sitecore-build-demo`.
2. Add a multi-page scraper: sitemap, nav, and one extract per template URL.
3. Add a presentation skill that creates Page Designs, Partial Designs, and `TemplatesMapping`, and fills Header and Footer from the client chrome.
4. Correct the Article and Landing skills to use Page Designs and `TemplatesMapping`.
5. Add a Brand page-type skill, and a path for a new client page type when the library types do not fit.
6. Add link rewriting, insert options, and listing pages.
7. Add visual QA against the source screenshots, including mobile.
8. Keep the known MCP limits in the plan: variants, rendering parameters, and component removal still need a write path or Pages.

## Out of scope for this record

Portal brand-hub setup, seed CreateOnly, and Channels registration are separate from this site-builder plan.
