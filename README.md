# Royal College Union

A responsive Next.js and TypeScript front end for the Royal College Union (RCU), the Official Alumni Association of the past pupils of Royal College.

## Run locally

This is now a Next.js project. Install dependencies and start the development
server with:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Each route now follows the official App Router
convention, for example `app/about/page.tsx` for `/about`.

Before publishing a change, run `npm.cmd run typecheck` to verify the TypeScript
codebase.

On Windows PowerShell, use `npm.cmd` (for example, `npm.cmd run dev`) if your
execution policy blocks the `npm.ps1` shim.

### Architecture

The app uses the Next.js App Router, TypeScript `.tsx` route pages, and a local
Tailwind CSS/PostCSS build. Shared UI lives in `components/`; static assets
belong in `public/`. The existing visual theme, responsive behavior, remote
imagery, theme switching, filters, and local-storage membership prototype are
preserved. Page-motion and animation effects have been removed.

## CMS: Payload + MongoDB

The site uses Payload CMS with MongoDB for editable homepage content, news,
events, Royalty Plus offers, and SERVE gallery items. It retains the existing
page content until a MongoDB collection contains entries.

1. Install and start MongoDB locally, then copy `.env.example` to `.env.local`.
2. Keep `MONGODB_URI=mongodb://127.0.0.1:27017/rcu` for a local database, or
   replace it with your MongoDB Atlas connection string.
3. Replace `PAYLOAD_SECRET` with a long, unique secret. In PowerShell, generate
   one with `[Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLower()`.
   This is required to secure editor sessions.
4. Run `npm run dev`, then open `http://localhost:3000/admin`. Create the first
   administrator account when prompted, then manage the content collections.

Images are stored as image URLs, so you can use a URL from `public/`, your web
host, or an image CDN. Do not expose `PAYLOAD_SECRET` in browser code or commit
`.env.local`. In production, use MongoDB Atlas or another persistent MongoDB
server; the contents of a local MongoDB instance only exist on that machine.
