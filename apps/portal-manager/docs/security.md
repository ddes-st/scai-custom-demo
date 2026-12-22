# Security

## What the app exposes

In direct mode the API returns only what Experience Edge for Content Hub already publishes, and only the fields the picker shows: id, name, subtitle, a short summary and image links. It never writes to Content Hub. System and automation definitions are never listed. Partner-only assets stay out of the picker.

The Content Hub token stays on the server (`CH_EDGE_TOKEN`, a Vercel environment variable). The browser only talks to the app's own `/api/*` routes. Hub mode is the production path: it holds no feed secrets, forwards tools APIs to a listed portal head, and adds the tools key on the server.

## The optional access key

Without a key, anyone who knows the app's URL can search the published catalogue through it in direct mode. That's acceptable when Edge content is public anyway. To restrict it:

1. Set `PICKER_ACCESS_KEY` (or `PORTAL_TOOLS_KEY`) to a random string of 24 or more letters, digits, `_` or `-`.
2. Register the routes in App Studio as `/picker_<key>`, `/setup_<key>`, and `/panel_<key>`. `?k=<key>` also works where a URL may carry a query.

The app reads the key from its route and sends it as `x-picker-key` (and `x-portal-tools-key`). The API compares it in constant time and answers `401` without it. The key reaches the browsers of authors who open the app, so treat it as a shared app secret, not a user credential.

Hub mode uses a separate `PORTAL_HUB_ACCESS_KEY` (sent as `x-portal-hub-key`). With `PORTAL_HUB_AUTH=either` or `token`, the author's Sitecore sign-in can also authorize hub calls.

## Gated files

In public mode with public links, image URLs are Content Hub public links. With `SITE_MODE` hybrid/gated or `PORTAL_FILES=asset`, binaries go through `/api/asset` after an access check. Partner documents are never served as public material. Hub mode loads files from the portal head.

## Framing

`next.config.ts` sends `Content-Security-Policy: frame-ancestors 'self' https://*.sitecorecloud.io https://*.sitecore.cloud`, so only SitecoreAI (and the app itself) can embed it.

## Secrets checklist

- `.env.local` is in `.gitignore`. Never commit it, and check `git status` before every commit.
- `npm run env:vercel` sends values to the Vercel CLI on stdin and prints nothing.
- If a token is ever pasted into a chat, a ticket or a commit, revoke it in Content Hub → Manage → API keys and create a new one.
