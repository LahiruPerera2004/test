## Royal College Union website

For first-time setup, production deployment, CMS access, and transfer of database content and uploads, see [HANDOVER.md](HANDOVER.md).

## Run locally

Set up `.env.local` as described in [HANDOVER.md](HANDOVER.md), then install
dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Public routes live under `app/(site)/`;
`app/(site)/about/page.tsx` serves `/about`.

Before publishing a change, run `npm.cmd run typecheck` to verify the TypeScript
codebase.

On Windows PowerShell, use `npm.cmd` (for example, `npm.cmd run dev`) if your
execution policy blocks the `npm.ps1` shim.

### Architecture

The app uses the Next.js App Router and Payload CMS. Public pages live in
`app/(site)/`, the Payload admin in `app/(payload)/`, shared UI in `components/`,
and content queries in `lib/content.ts`. Static assets live in `public/`.
The site uses Tailwind CSS, GSAP, and Lenis for its styles and scroll effects.

## CMS: Payload + MongoDB

The site uses Payload CMS with MongoDB for editable homepage content, news,
events, Royalty Plus offers, and SERVE gallery items. CMS content is stored in
MongoDB and is not included in this repository.

Gallery uploads are stored in the server's `media/` directory. See
[HANDOVER.md](HANDOVER.md) for CMS access, publishing, and data transfer.
