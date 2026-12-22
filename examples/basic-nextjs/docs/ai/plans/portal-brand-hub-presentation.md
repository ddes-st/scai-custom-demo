# Portal brand-hub presentation plan

Recorded 2026-12-21. `group/sodexo` and `group/shared` are in good shape. This plan is the remaining seed and setup work for `marketing` / `sodexo-brand-hub`.

## What the Page Editor shows today

The editing host is deployed. Home still does not match the brand hub that the `sodexo` branch and the connected instance rendered.

Expected Home:

- Purple header with Brand portal, Assets, Products, Brands, Campaigns, Collections, News, Guidelines
- Search hero: “What are you making today?”
- Start from the job
- Our brands
- New and approved
- Footer CTA: “This is what good looks like”

Current Home:

- Header and footer placeholders are empty
- Main content is the brand-hub component list, still in placeholder or error state
- Media library and Brand grid report “Experience Edge didn't answer”
- Guide banner shows “[No text in field]” and a placeholder image
- Partial Designs and Page Designs folders exist and are empty
- Portal Home Page, Section Page, and Detail Page standard values carry only the empty layout device
- Home `__Final Renderings` is empty and the page `Page Design` field is empty

The seed creates the page data templates. The portal setup was written to put header and footer on those templates’ standard values, and to skip Partial Designs. CreateOnly then left the standard values as the empty layout created with the templates. Pages therefore have main content and no chrome.

## Best-practice model

Use the same SXA presentation model as `group/sodexo`:

1. Partial Design `Header` (`fd2059fd`) holds the Portal Header rendering in `headless-header`.
2. Partial Design `Footer` (`fd2059fd`) holds the Portal Footer rendering in `headless-footer`.
3. Page Design `Default` (`1105b8f8`) lists those two partials.
4. `TemplatesMapping` on the Page Designs folder assigns Portal Home Page, Portal Section Page, and Portal Detail Page to that design.
5. Template standard values keep the layout id. Section pages keep the compact hero. Header and footer stay off the standard values so they are not rendered twice.
6. Page `__Renderings` stay deltas in `headless-main`.
7. Each site, including a microsite, owns its Partial Designs. A microsite Header points at that site’s header datasource.

Foundation template ids `BF680756` and `EBCFFAE1` are the wrong masters for this environment. Live Partial Designs and Page Designs folders accept `fd2059fd` and `1105b8f8`.

## Setup changes

- Create the missing Partial Designs, Page Design, and `TemplatesMapping`.
- Repair unfinished standard-value layouts even in CreateOnly: empty device, or a layout that still places header and footer.
- Repair empty partial layouts and an empty `PartialDesigns` list in CreateOnly. Leave authored layouts alone.
- Write `Page Design` on existing pages when that field is empty.
- Point the chrome check at the partial designs. Fail the check when Header, Footer, or `TemplatesMapping` is missing.
- Bump `COLLECTION_VERSION` because the standard-value layouts changed.

Do not run a full `setup.ps1 -Reset`. That would write the seed Home shell onto the live Portal Home Page. Re-run portal setup without `-Reset`, then publish.

## Verification

CreateOnly publish on Factory Demo, 2026-12-21:

- Header and Footer partials use template `fd2059fd` and hold the portal datasources in `headless-header` and `headless-footer`
- Default Page Design uses template `1105b8f8` and lists both partials
- `TemplatesMapping` assigns Portal Home Page, Portal Section Page, and Portal Detail Page to that design
- Home Page and Detail Page standard values have the layout id and no header or footer
- Section Page standard values keep the compact hero
- Home `Page Design` points at Default; the Home layout delta still has the brand-hub main components
- Page `__Final Renderings` stays empty, which is normal for SXA: partials merge at render time

Reload Pages on the brand-hub Home to confirm the header and footer. Pages login is required for that visual check.

## Theme and body column

Live Portal Settings Theme fields were empty after CreateOnly setup. The head then used `FALLBACK_ACCENT` `#9528e6`, which is the bright purple on the current Home. The earlier brand hub used the deeper indigo `#3c1f8b`. Setup now writes that accent when Accent is empty, including CreateOnly.

The earlier Home body sat on the default cream canvas `#e7e3da`. The brand hub canvas is white `#ffffff`. Header Chrome `bar` selects that default, setup writes `--site-canvas` `#ffffff` into ThemeVars when ThemeVars is empty, and the hub-bar shell uses `--site-canvas`. Other portal verticals keep the cream canvas.

Body sections are a 1240px centered column. Editor notices and other blocks that are not `.portal-section` stayed full width. The brand-hub stylesheet now puts those blocks in the same column. Header, search hero, overlay cards, compact hero, and the guide banner stay full bleed.

## Page data templates

The portal uses three page templates, all inheriting the collection Page template:

- Portal Home Page: the site Home. Insert options are Portal Section Page.
- Portal Section Page: listing and hub pages. Insert options are Portal Section Page and Portal Detail Page, so a Sales kit section can hold nested sections and a listing can hold its detail wildcard.
- Portal Detail Page: Content Hub entity pages and `*` wildcards. These are leaves, so insert options stay empty.

`TemplatesMapping` assigns Default to those three templates and to the collection Page template. A leftover Page item still gets the header and footer. The collection Page standard values also get the layout id and the section and detail insert options.

CreateOnly repairs insert options when they are empty, still the inherited Foundation Base Page, or still the earlier setup value. Authored insert options stay.

The collection Page standard-values item can exist without an English version. Setup adds that version before it writes the layout and insert options. Detail Page insert options stay empty on purpose: Pages shows that as NONE SET. Publish includes the collection Page template, because that template sits beside the Portal folder.

CreateOnly publish on Factory Demo, 2026-12-21, after the English-version repair:

- Collection Page standard values have an English version, the layout id, and Portal Section Page plus Portal Detail Page insert options
- Portal Home Page insert options are Portal Section Page
- Portal Section Page insert options are Portal Section Page and Portal Detail Page
- Portal Detail Page insert options are empty
- `TemplatesMapping` assigns Default to Page, Portal Home Page, Portal Section Page, and Portal Detail Page
- Home insert options are Portal Section Page; Sales and nested Sales sections offer Section and Detail; the brands wildcard is a leaf
- Portal Settings Accent is `#3c1f8b`; ThemeVars stayed empty on that publish, so the body still used the default cream canvas `#e7e3da`

CreateOnly publish on Factory Demo, 2026-12-22: Portal Settings ThemeVars is `{"--site-canvas":"#ffffff"}` on master and on the CM Edge graph. Header Chrome is `bar`. The portal editing host deploy `f7baf14d5` includes the brand-hub white canvas default.

## Separate from presentation

“Experience Edge didn't answer” on Media library and Brand grid is a Content Hub / Experience Edge loader failure. `examples/portal/.env.local` has empty Sitecore Edge context ids in this workspace. Recheck those sections after the presentation publish. Empty picks and the guide banner image can stay empty until Content Hub Edge answers.

## Out of scope

- `group/sodexo` and `group/shared` seed repair
- Site-builder pipeline work in `site-builder.md`
- Phase 3 modern-recipe and WSA / comunicare
