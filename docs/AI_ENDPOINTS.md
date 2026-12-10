# GEO endpoints

Both rendering hosts expose the same GEO routes. The handlers live in each app.

| Host | App |
|---|---|
| Demo builder | `examples/basic-nextjs` |
| Portal | `examples/portal` |

| URL | Handler | Rewrite |
|---|---|---|
| `/.well-known/ai.txt` | `src/app/api/well-known/ai-txt/route.ts` | `next.config.ts` rewrites `/.well-known/ai.txt` to `/api/well-known/ai-txt` |
| `/ai/service.json` | `src/app/ai/service.json/route.ts` | Served by the App Router path. No rewrite. |
| `/sitemap-llm.xml` | `src/app/api/sitemap-llm/route.ts` | `next.config.ts` rewrites `/sitemap-llm.xml` to `/api/sitemap-llm` |

`ai.txt` is generated per request. It allows the common AI crawlers and lists the AI endpoints and the LLM sitemap. The text still names `/ai/summary.json` and `/ai/faq.json`. Those two routes are not implemented in either host.

`/ai/service.json` returns a hardcoded `services` array with a `lastModified` timestamp. It revalidates every hour. Edit the array in that host's `route.ts` to change the services.

`/sitemap-llm.xml` lists the paths that host exposes to LLM crawlers, including `/ai/service.json`.
