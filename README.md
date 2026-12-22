# Build a Custom Demo

> # Three apps
> **The demo builder runs on `examples/basic-nextjs`. The portal runs on `examples/portal`. Marketplace tools run on `apps/portal-manager`.**

Turn a client's homepage (screenshot + URL) into a themed, content-filled Sitecore XM Cloud demo
on your own environment. Once setup is done, you build a demo by typing one sentence and attaching
a screenshot — the agent does the rest, pausing once for your approval before it writes anything to
Sitecore.

> **Recommended models:** for your first run, use an advanced/frontier model — **Opus**, **Fable**,
> or **Codex** — for the most reliable end-to-end result. It also works okay with Cursor's basic
> model, but you may need to make some adjustments along the way.

---

## Deploy the solution

Use a fresh SitecoreAI environment. Do not create `/sitecore/templates/Project/core` in the Content Editor before the deploy, and do not create `/sitecore/content/group` before the seed. Serialization creates those items with the IDs stored in this repository. Creating the same paths first gives them different IDs, and the push collides.

`xmcloud.build.json` is the deploy definition. These rendering hosts are enabled:

| Host | App | Node |
|---|---|---|
| `basic-nextjs` | `examples/basic-nextjs` | 24.14.1 |
| `portal` | `examples/portal` | 24.22.1 |

Portal Manager (`apps/portal-manager`) is a separate SitecoreAI Marketplace app. It is not a rendering host in `xmcloud.build.json`. Deploy it on its own, then register it in App Studio. Setup, field Source, and hub connections are in [apps/portal-manager/README.md](apps/portal-manager/README.md).

`authoringPath` is `./authoring`, so a Deploy app build pushes the serialization modules registered in `sitecore.json`. That module is the `core` library. The `group` collection, Sodexo, shared, and the portal shell live in `authoring/seed` and are not part of that push.

### What the deploy creates

**Core.Project** — templates and renderings under `/sitecore/templates/Project/core` and `/sitecore/layout/Renderings/Project/core`. Page types (Article, Landing, Brand Page), Blank Page Template, and Headless Site are in this module. Brand Page inherits **Brand Page Base**. A deploy does not create a site.

The `sodexo` site uses the `basic-nextjs` editing host. The seed creates the `group` collection, then shared and Sodexo under it. The `group` push is one item: it creates or updates `/sitecore/content/group` and does not write or delete `/sitecore/content/group/sodexo` or `/sitecore/content/group/shared`. The `marketing` collection and the `sodexo-brand-hub` site are a seed shell under `authoring/seed/portal`. Portal setup fills that site after the seed.

The YAML files under `authoring/seed` are the content seed. `authoring/seed/seed-content.ps1` does not contain the pages or field values. It registers those files with the Sitecore CLI and pushes or pulls them. Keep the YAML. Deleting it removes the seed.

A later `-Pull` rewrites that YAML from Sitecore for `/sitecore/content/group/shared` and `/sitecore/content/group/sodexo` only. New items under those two paths are added. Changed items are updated. Items removed in Sitecore are removed from the YAML. The next seed run on another environment creates any item that is in the YAML and missing there. Channels creates the site items first, with the Empty site templates. The seed writes the YAML field values onto those items while Home still uses that Empty template, and while Page Designs still has no template mapping. After that, field edits to items that already exist are applied only with `-Reset`. Content outside those two paths, including Modern Recipe and Comunicare, is not pulled. The portal shell is pushed by the seed and is not pulled: portal setup owns the pages it creates after the shell.

### Commands

Run these from the repository root. CLI install steps are in [examples/basic-nextjs/README.md](examples/basic-nextjs/README.md#deploy). `-Environment` is the Sitecore CLI connection name in `.sitecore/user.json`. In this repo that name is `sodexo`. It is not a switch for which site to create.

**Library.** This is what a Deploy app build pushes.

```bash
dotnet sitecore cloud login
dotnet sitecore cloud environment connect --environment-id <environment-id> --allow-write
dotnet sitecore ser push -i Core.Project -n sodexo
dotnet sitecore ser pull -i Core.Project -n sodexo
```

| Command | Reads or writes | What it does |
|---|---|---|
| `ser push -i Core.Project` | Writes Sitecore | Creates or updates templates and renderings under `Project/core`. |
| `ser pull -i Core.Project` | Writes YAML | Refreshes `authoring/items/project` from Sitecore. |

Do not run this push against the environment this branch was pulled from. The library paths on that environment are still the previous names.

**Brands, collections, and sites.** `authoring/setup/catalog.json` lists each brand, then its Sitecore collections, then the sites in each collection. Sodexo is the first brand. Its collections stay `group` (`shared`, `sodexo`) and `marketing` (`sodexo-brand-hub`). A new brand uses a lowercase id (`loreal`, `chanel`, `comexposium`) and collection ids `<brand>-<division>` (`loreal-marketing`).

`authoring/setup/setup.ps1` creates every brand by default. `-Brand`, `-Collection`, and `-Site` limit the run. The script registers the selected collections and sites with Channels, pushes their seed YAML, then runs each selected site's setup script.

**Channels, then the content seed.** Channels lists collections and sites from the Sites API. The seed calls that API first, then pushes the YAML. For Sodexo, shared is applied before Sodexo so links from Sodexo to shared items resolve. The portal shell is applied last.

The Sites API does not accept the interactive `dotnet sitecore cloud login`. In Deploy, open the environment, then **Credentials → Environment → Create credentials → Automation**. Set `XMC_CLIENT_ID` and `XMC_CLIENT_SECRET` in the same PowerShell session as the seed. An organization-level client is rejected.

On an environment where the seed already created those items, Channels cannot adopt them. Delete `/sitecore/content/group` and `/sitecore/content/marketing` in Content Editor, then run the seed again. The API recreates the collection and site records, and the seed puts the pages back.

```powershell
$env:XMC_CLIENT_ID = "<automation client id>"
$env:XMC_CLIENT_SECRET = "<automation client secret>"
powershell -ExecutionPolicy Bypass -File authoring/setup/setup.ps1 -Environment sodexo
powershell -ExecutionPolicy Bypass -File authoring/setup/setup.ps1 -Environment sodexo -Publish
powershell -ExecutionPolicy Bypass -File authoring/setup/setup.ps1 -Environment sodexo -Brand sodexo
powershell -ExecutionPolicy Bypass -File authoring/setup/setup.ps1 -Environment sodexo -Brand sodexo -Collection marketing
powershell -ExecutionPolicy Bypass -File authoring/setup/setup.ps1 -Environment sodexo -Reset -Publish
powershell -ExecutionPolicy Bypass -File authoring/seed/seed-content.ps1 -Environment sodexo -Pull
```

| Command | Reads or writes | What it does |
|---|---|---|
| `setup.ps1` | Writes Sitecore | Creates every brand in the catalog: Channels, seed YAML, then each site setup. `-Brand`, `-Collection`, and `-Site` limit the run. |
| `seed-content.ps1` | Writes Sitecore | Same Channels and YAML steps, without the site setup scripts. Writes the YAML onto the items Channels created, then creates missing seed items and leaves existing ones. |
| `-Publish` | Writes Sitecore | Same push, then publishes the items the push touched. Has no effect together with `-Pull`. |
| `-Reset` | Writes Sitecore | Writes the YAML field values onto seed items that already exist, and creates items that are missing. Does not delete items authors added. Cannot be combined with `-Pull`. |
| `-Pull` | Writes YAML | Refreshes `authoring/seed/shared` and `authoring/seed/sodexo` from Sitecore. Does not pull the library, the `group` item, or the portal shell. |

Run the seed push against a fresh environment. `-Pull` is the command to run against the environment where authors changed content, when those changes should become the next seed.

**Portal setup.** Run this after the seed. `XMC_ENV` is the same CLI connection name as `-Environment` on the seed script. The defaults are collection `marketing` and site `sodexo-brand-hub`. The command creates items that are missing and leaves existing items as they are. `-Reset` writes the setup values onto items that already exist. `-Publish` publishes the templates, renderings, and site the setup touched.

```bash
export XMC_ENV=<connection-name>
node tools/sodexo-brand-hub-setup.mjs
node tools/sodexo-brand-hub-setup.mjs -Publish
node tools/sodexo-brand-hub-setup.mjs -Reset
node tools/sodexo-brand-hub-setup.mjs -Reset -Publish
node tools/check-portal-setup-copies.mjs
node tools/check-portal-setup-copies.mjs --sync
```

### 1. Deploy from SitecoreAI

1. Create an empty environment and leave the content tree alone.
2. Connect this repository in the SitecoreAI Deploy app and deploy.
3. Confirm `/sitecore/templates/Project/core` and `/sitecore/layout/Renderings/Project/core` exist. The content tree has no `group` site yet.
4. Run `authoring/setup/setup.ps1 -Environment <connection-name> -Publish`. It registers the catalog collections and sites with Channels, writes the seed YAML onto the items Channels created, then runs each site setup, including `sodexo-brand-hub`. A later run leaves items that already exist. `-Reset` writes the seed and setup values back. `-Brand`, `-Collection`, and `-Site` limit the run.

Host setup for each app is in [examples/basic-nextjs/README.md](examples/basic-nextjs/README.md#deploy), [examples/portal/README.md](examples/portal/README.md#deploy), and [apps/portal-manager/README.md](apps/portal-manager/README.md).

`docs/ai/config/project.yaml` names the default `basic-nextjs` site `group` / `sodexo`. Comunicare is `WSA` / `comunicare`. The portal is `marketing` / `sodexo-brand-hub`. A new client demo sets its own `siteName` on its own branch.

## Step 1 — Fork (or template) the repo and branch off `main`

> **⚠️ Important:** Do **not** clone this repository directly. **Fork it** or use it as a
> **template** ("Use this template" on GitHub). You only need the **`main` branch**.

```bash
# After forking / creating from template, clone YOUR copy:
git clone <your-fork-url>
cd <repo>/examples/basic-nextjs
git checkout main && git pull
git checkout -b <client>-demo
```

Use one branch per demo so each runs on its own isolated environment.

## Step 2 — Install dependencies

```bash
npm install
npx playwright install chromium
```

Verify the scraper runs (must be run from inside `examples/basic-nextjs`):

```bash
node docs/ai/scripts/site-scraper.mjs --help
```

## Step 3 — Deploy the app

Follow [Deploy the solution](#deploy-the-solution). That deploy creates the `core` library and the `group` / `sodexo` site, and builds the `basic-nextjs` and `portal` hosts. The default site for that host is `group` / `sodexo`.

_(Optional)_ Connect a Content Hub (DAM) environment. If you provision a Content Hub instance and have a login, client images are uploaded there automatically. Without it, images fall back to manual upload.

## Step 4 — Connect the marketer MCP

In your coding agent (e.g. Claude Code), connect the `sitecore-marketer` MCP server pointed at your
XM Cloud environment:

```
/mcp
```

If a Sitecore call later says "token expired", run `/mcp` again and retry.

## Step 5 — Add Content Hub credentials _(optional)_

Skip this step if you are not using Content Hub — images will fall back to manual upload.

```bash
cp docs/ai/config/credentials.example.yaml docs/ai/config/credentials.local.yaml
```

Edit `docs/ai/config/credentials.local.yaml` (gitignored — never committed):

```yaml
contentHub:
  host: "https://<your-instance>.sitecoresandbox.cloud/"
  authMethod: "simple"
  user: "<user>"
  password: "<password>"
  clientId: ""
  clientSecret: ""
  uploadConfig: "AssetUploadConfiguration"
```

Validate the credentials:

```bash
node docs/ai/scripts/upload-to-content-hub.mjs --images-dir docs/ai/demos/test --dry-run
# prints [auth] OK when valid
```

The file must be named `credentials.local.yaml`.

## Step 6 — Run the demo build

Ask your agent this, and **attach a full-page screenshot** of the client homepage:

```
create a custom demo for https://www.yokohama-tws.com/de-de
```

A screenshot is required — the build will not start without one. Non-English source sites are
supported; all content is translated to English automatically.

## Step 7 — Approve the plan

The agent analyzes the page and stops to ask you:

- Is the build plan correct? Approved to proceed?
- Pixel-perfect custom variants, or generic template variants?

Answer, and it continues: extract content, upload images, create and fill datasources, apply the
theme, build variants, and assemble the page.

## Step 8 — Finish the demo

When it completes, do the short manual list it hands you (in `docs/ai/demos/<client>/`):

1. Set component variants in the Pages editor (from `variant-checklist.md`).
2. Wire NavigationHeader + SiteFooter in the Header/Footer partial designs.
3. Restart the dev server / redeploy so new components load.

To view locally:

```bash
cp .env.remote.example .env.local   # fill in your XM Cloud values
npm run dev
```

---

## Enable search _(optional)_

Adds a full search experience to any custom demo: a **results page** (instant filtering, sort,
pagination, shareable `?q=` links), an auto-updating **"Latest content" strip**, a **typeahead
suggest box**, and a **search pill in the site header**. The React components ship with this repo
(`SearchResults`, `SearchCollection`, `SearchTypeahead` + the NavigationHeader search slot) — 
enabling search is configuration, not coding.

> # ⚠️ Search does NOT work in the Pages editor or Preview
> **By design, the search components never call the live search API in editing or preview mode —
> they render skeleton placeholders there. Seeing skeletons in Page Builder is normal, not
> broken.** To see search actually working you need the app running as a real rendering host:
> the **deployed site** (Vercel / XM Cloud rendering host) or **local `npm run dev`** opened
> directly at `http://localhost:3000` — not through the editor iframe.

> # ⚠️ Publishing is NOT enough — re-run the index after every content change
> **The search index is a snapshot, not a live view. Any content change — a new article, an
> updated title, a swapped image — stays invisible to search even after you publish, until you
> manually re-run the index** in Sitecore AI → Search → Configuration Manager (open the source →
> run/re-index). The order matters and both steps are required: **1) publish, 2) re-index.**
> Re-indexing before publishing re-reads the old published content and changes nothing.
> Same for deletions: a deleted article keeps appearing in results until a publish + re-index.

Full recipe and field reference: [`docs/ai/catalog/capabilities-registry.yaml`](examples/basic-nextjs/docs/ai/catalog/capabilities-registry.yaml)
(the `search` capability). Endpoint behavior and gotchas:
[`docs/ai/reference/agent-api-limitations.md`](examples/basic-nextjs/docs/ai/reference/agent-api-limitations.md) § 6.

### Step A — Prepare the content

Search shows what the index ingested, so the content template needs the fields you want on the
result cards: a title, a body/description, a date, an image — and **a URL field** (e.g.
`ArticleUrl`, Single-Line Text, filled with each page's site-relative path like
`/Articles/My-Article`). Indexes have no URL attribute by default; without this field, result
cards render without links. Ask your agent to add and fill it if the demo content doesn't have one.

Then **publish** — the index only sees published content.

### Step B — Create the search source (Sitecore AI UI)

In **Sitecore AI → Search → Configuration Manager**, create a source over your content. On the
field-configuration screen:

- **Include** every field the cards need (title, description, image, date, URL field).
- Mark the title and description **Searchable** (what the keyphrase matches against).
- Mark the date field **Sortable** (powers the sort control and the "latest" strip).
- Do **not** mark the URL field Searchable (URL text would pollute matching).

The source's Fields tab should end up looking like this (articles example):

![Search source field configuration — Include, Searchable, and Sortable flags per field](docs/images/search-source-fields.png)

> ⚠️ A source's field set is **fixed at creation** — fields added to the template later never
> appear in an existing index. If you need another field, create a new source and repoint the
> datasource items to its GUID.

Run the index, then copy the **index GUID** from the index details (also visible in the index URL).

### Step C — Create the Sitecore items (agent)

Ask your agent, giving it the GUID and your field names:

```
Enable search for this demo. Index GUID: <guid>.
Map title=<TitleField>, description=<BodyField>, image=<ImageField>,
link=<UrlField>, date=<DateField>. Results page: <page>.
```

Following the capabilities registry, the agent creates the datasource templates/renderings (first
time only), one datasource item per component with your index GUID + attribute mappings, places
the components (results page + strip), and wires the **header search** via the NavigationHeader
datasource's `Search` section (leave its `SearchIndex` empty for no header search).

Any mapping you leave empty degrades gracefully — cards simply render without that element.

### Step D — Verify

```bash
cd examples/basic-nextjs

# HTTP boundary: dumps the exact attribute names + documents the index returns
node docs/ai/scripts/search-probe.mjs <index-guid> [keyphrase]

# Browser protocols (dev server running):
node docs/ai/scripts/search-verify.mjs      # results page
node docs/ai/scripts/collection-verify.mjs  # latest-content strip
node docs/ai/scripts/typeahead-verify.mjs   # typeahead + ?q= handoff
```

The browser scripts assert this repo's built-in articles corpus — for a different vertical, ask
the agent to adapt the expected titles/queries (a few lines at the top of each script).

If something looks off, probe first — no-result queries usually mean unpublished content or a
stale index, and the probe shows the real attribute names to use in the mappings. Note the index
refreshes on publish + re-run, and keyphrase matching is loose (multi-word queries match partial
words — the expected document ranks first rather than being the only hit).