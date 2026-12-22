# Cursor prompts

Paste these one at a time in Cursor, in `apps/portal-manager`.

## 1. Understand the app

```
Read README.md and docs/architecture.md, then lib/portal/hub.ts, lib/portal/tools-fetch.ts, lib/edge.ts, lib/catalog.ts and components/PickerApp.tsx.
Explain in 10 bullet points how a search request flows in hub mode and in direct mode, and where the field value is read and written through the Marketplace SDK.
Don't change any files.
```

## 2. Environment variables

```
Create .env.local from env.local.example.
For the local picker fallback, set CH_HOST to https://<my tenant>.sitecoresandbox.cloud and leave hub mode off.
I'll paste CH_EDGE_TOKEN myself, so leave it empty and tell me where to put it.
If my key is a preview key, set CH_EDGE_URL to the tenant's /api/graphql/preview/v1 endpoint.
Don't print any token in the chat and don't commit .env.local.
```

## 3. Run and check

```
Run npm install and npm run dev.
Open http://localhost:3000 and tell me what the Connection card says.
If it's not connected, read the error and tell me whether it's the key, the endpoint or Edge publishing.
Then open http://localhost:3000/picker and confirm the type chips and the filters load.
```

## 4. GitHub

```
Initialise git if needed, check git status shows no .env.local, commit everything with the message
"Portal Manager: SitecoreAI Marketplace tools for the portal",
then create a private GitHub repo with the gh CLI and push main.
```

## 5. Vercel

```
Using the Vercel CLI: vercel link to a new project named portal-manager,
then npm run env:vercel to push .env.local to production and preview,
then vercel --prod. Tell me the production URL and open /api/status on it.
```

## 6. Register in App Studio

```
Using docs/register-app.md, give me the exact values to enter in App Studio for this deployment URL: <url>.
If an access key is set in .env.local, the routes must be /picker_<key>, /setup_<key>, and /panel_<key>. Show the route without printing the key in full.
```

## 7. Change what's offered

```
Only offer Products, Brands and Images and files in the picker.
Use PICKER_ONLY_DEFINITIONS in .env.local and on Vercel (npm run env:vercel, then vercel --prod).
Don't change the code.
```

## 8. Add a built-in profile

```
In lib/profiles.ts, add a built-in profile for <Edge type name, e.g. M_Content_Blog>:
label "Blog post", labelPlural "Blog posts", title from <field>, subtitle from <field>, image from <relation>.
Check the field names with a GraphQL introspection query through lib/edge.ts (edgeTypeFields), then run npm run typecheck.
```
