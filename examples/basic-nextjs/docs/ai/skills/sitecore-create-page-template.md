# Sitecore create page template

Use this skill when creating a new Sitecore XM Cloud **page template** (route template) that inherits from Site Page and adds page-type-specific fields.

## Trigger hints
Use this skill when:
- the user wants a new page type (Article, Event, Case Study, Product, etc.)
- the request involves creating a route template with custom fields
- the user says "create a page template", "new page type", "article template", "event page"
- a page-type orchestrator skill (e.g., `sitecore-create-article-page`) delegates template creation here

## Do not use this skill when
- the request is about a datasource component template (use `sitecore-create-simple-component` or `sitecore-create-list-component`)
- the request is about rendering parameters only
- the request is about modifying an existing page template's presentation (use partial designs directly)

---

## Load first
- `docs/ai/config/project.yaml`
- `docs/ai/catalog/page-architecture.yaml`
- `docs/ai/catalog/page-template-registry.yaml`
- `authoring/setup/catalog.json`
- `docs/ai/reference/sitecore-rules.md`
- `docs/ai/reference/sitecore-marketer-mcp-reference.md`
- `docs/ai/manifests/sitecore-manifest.yaml`
- `docs/ai/skills/sitecore-maintain-manifest.md`

---

## Inputs to collect

- `pageTypeName` — PascalCase name for the page template (e.g., `ArticlePage`)
- `templateSectionName` — name for the new template section (e.g., `Article Data`)
- `baseTemplatePath` — Site Page path `/sitecore/templates/Project/core/Blank Page Template` (ID `cebd0936-6b37-42b5-b169-369bb1c3c06a`)
- `fields` — list of field names, types, and purposes
- `sharedDataTemplates` — optional list of shared data templates to create (e.g., Person)
- `contentTreeParent` — where pages of this type will be created (e.g., `/Home/Articles`)
- `insertOptions` — whether to set insert options on the parent page

---

## Required workflow

1. Read `docs/ai/config/project.yaml` for project paths.
2. Read `docs/ai/catalog/page-architecture.yaml` and the site's `capabilityPacks` in `authoring/setup/catalog.json`.
3. Read `docs/ai/manifests/sitecore-manifest.yaml` for existing state.
4. Check `docs/ai/catalog/page-template-registry.yaml` for the page type definition.
5. Stop if the page type is not in the site's capability packs, or if it adds neither route fields nor a listing contract.
6. If the page template already exists in the manifest with `status: complete`, confirm with user before re-creating.
7. If `status: partial` or `failed`, resume using recorded item IDs.
8. Before implementation, show:
   - page type name and inheritance from Site Page
   - field schema
   - shared data templates (if any)
   - content tree structure
   - plan
9. Then implement.

---

## Implementation steps

### Step 1 — Resolve Site Page

Inherit Site Page. Do not resolve the base template from Home.

1. Get `/sitecore/templates/Project/core/Blank Page Template` via `get_content_item_by_path`
2. Confirm the ID is `cebd0936-6b37-42b5-b169-369bb1c3c06a`
3. Confirm it carries Title, `baseMetadataTitle`, `baseMetadataDescription`, `baseMetadataKeywords`, `baseMetadataAuthor`, `baseOgTitle`, `baseOgDescription`, `baseOgImage`, and `baseOgType`

Record the Site Page ID in the manifest.

### Step 2 — Create shared data templates (if any)

For each shared data template (e.g., Person):

1. Create a template folder under `projectTemplatesRoot/Data/` if it doesn't exist
2. Create the template item (using Template template ID `ab86861a-6030-46c5-b394-e8f99e8b87db`)
3. Set `__Base template` to `{1930BBEB-7805-471A-A3BE-4858AC7CF696}|{44A022DB-56D3-419A-B43B-E27E4D8E9C41}` (Standard Template + Grid Parameters)
4. Create template section
5. Create template fields with explicit `Type` set on each
6. Create `__Standard Values` (name=`__Standard Values`, parentId=template ID, templateId=template ID)
7. Create data folder under `dataRoot/` (e.g., `/Data/People`)
8. Create a folder template if needed, with insert options pointing to the data template
9. Set insert options on the data folder instance

Verify each item after creation.

### Step 3 — Create the page template

1. Create the template item under `pageTemplatesRoot` (`/sitecore/templates/Project/core/Page Types/`)
   - Template ID: `ab86861a-6030-46c5-b394-e8f99e8b87db`
2. Set `__Base template` to Site Page (`cebd0936-6b37-42b5-b169-369bb1c3c06a`)
   - This inherits Title, Content, navigation, sitemap, Page Design, SxaTags, JSS metadata, and the enterprise metadata interfaces.
3. Create the template section (e.g., "Article Data")
4. Create each template field with explicit `Type`
   - For Droptree fields, set `Source` to the data folder path (e.g., `/sitecore/content/sodexo-group/global/Data/People`)
5. Create `__Standard Values`:
   - `name = "__Standard Values"`
   - `parentId = page template ID`
   - `templateId = page template ID`
   - Do not store a site Page Design ID on shared standard values. Map the template through TemplatesMapping with `sitecore-create-site-presentation`.

### Step 4 — Set up content tree

1. Resolve the parent page path from `page-architecture.yaml` and the registry (for example `/Home/Articles`, `/Home/Landing Pages`, `/Home/Services` on global)
2. If the parent page doesn't exist, create it using the area Home type, or Site Page when the parent is Home
3. Set insert options on the parent page to include the new page template
   - Read current `__Masters` field on the parent
   - Append the new page template ID
4. Home pages use the area Home type. Category pages use the Listing type. Detail pages use the Detail type.

### Step 5 — Update Layout.tsx RouteFields

Add the new route fields to the `RouteFields` interface in `src/Layout.tsx`:
- Import any new field types needed
- Add each field with its TypeScript type
- Use optional fields (`?`) for all new additions

### Step 6 — Update manifest

Record in `docs/ai/manifests/sitecore-manifest.yaml`:
- Page template item ID and path
- Template section and field IDs
- `__Standard Values` ID
- Shared data template IDs (if any)
- Data folder IDs
- Content tree parent page ID
- Status: `partial` during creation, `complete` after verification

---

## Verification checklist

- [ ] Site Page resolved and recorded
- [ ] Page type is allowed by the site capability packs
- [ ] Page template created and inherits from Site Page
- [ ] Shared standard values do not store a site Page Design ID
- [ ] Template section exists with correct name
- [ ] All fields exist with correct `Type`
- [ ] Droptree fields have correct `Source` set
- [ ] `__Standard Values` created and based on owning template
- [ ] Shared data templates created (if any) with fields, section, `__Standard Values`
- [ ] Data folders created with insert options
- [ ] Content tree parent page exists with insert options set
- [ ] `Layout.tsx` RouteFields updated
- [ ] Manifest updated

---

## Output format

Before implementation:
1. page type name and inheritance chain
2. field schema table
3. shared data templates (if any)
4. content tree structure
5. plan

After implementation:
1. MCP actions performed
2. items created with IDs
3. files changed
4. verification results
5. manifest entry
