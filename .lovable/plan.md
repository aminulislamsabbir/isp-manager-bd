
User wants `vercel.json` at project root with SPA rewrite config so their Vercel deployment (`ispsolution.vercel.app`) stops 404-ing on routes like `/c/netbd`.

This is a simple, valid request — one file, no code logic, no risk to Lovable hosting (Lovable ignores `vercel.json`). It only affects their separate Vercel deployment.

## Plan

**Create** `vercel.json` at project root:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## What this does

- On Vercel, all unmatched routes (`/c/netbd`, `/dashboard`, `/login`, etc.) get rewritten to `/index.html`
- React Router then handles the route client-side
- Fixes the 404 on direct visit / refresh of deep links

## Notes

- No effect on Lovable hosting (Lovable ignores `vercel.json` — it has built-in SPA fallback)
- After creating the file, push to your Git repo connected to Vercel; Vercel will auto-redeploy
- Database/auth still need correct env vars on Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) — separate concern from routing
