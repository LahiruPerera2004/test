# Project handover

This is the Royal College Union website. It runs on Next.js with Payload CMS and MongoDB. The code repository alone does **not** contain the CMS content or uploaded gallery files.

## What the new maintainer needs

- Access to this repository and the deployment account.
- The production MongoDB connection string and a database backup or access to the existing database.
- The production `PAYLOAD_SECRET` and the site's HTTPS domain, shared through a secure channel.
- A copy of the server's `media/` directory if the Gallery has uploads. Payload stores those files on disk; they are not in Git.
- A Super Admin account for `/admin`. Do not create a new first user against an existing production database.

The current project has no seed script, migration script, Docker setup, or deployment configuration. Confirm the hosting, database backup, DNS, and file storage arrangements with the current owner before switching production traffic.

## Run locally from a fresh checkout

1. Install Node.js **20.9 or newer**, npm, and MongoDB (or obtain a MongoDB connection string). The installed Next.js package declares Node `>=20.9.0`.
2. From the project root, install the versions in `package-lock.json`:

   ```bash
   npm ci
   ```

3. Copy `.env.example` to `.env.local` and set:

   | Variable | Use |
   | --- | --- |
   | `MONGODB_URI` | Required MongoDB URL. The example uses a local `rcu` database. |
   | `PAYLOAD_SECRET` | Required long random secret. Use at least 32 characters for production. |
   | `PAYLOAD_PUBLIC_SERVER_URL` | Set to the deployed HTTPS origin in production, such as `https://rcu.lk`. Leave empty for local development. |
   | `NEXT_PUBLIC_MEMBER_PORTAL_URL` | Optional external member portal link in the header. Omit it if there is no portal. |

   In PowerShell, a suitable secret can be generated with:

   ```powershell
   [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLower()
   ```

4. Start MongoDB or confirm the remote database is reachable, then run:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` for the website and `http://localhost:3000/admin` for Payload. On a **new empty database**, create the first Super Admin when prompted. On an existing database, sign in with an existing account.

On Windows PowerShell, use `npm.cmd` in place of `npm` if the execution policy blocks the npm PowerShell shim.

## Content and admin workflow

Payload manages the homepage hero, news, events, offers, publications, projects, batches, gallery, organisations, contact details, and other editable pages. Public content queries are in `lib/content.ts`; collection definitions and permissions are in `payload.config.ts`.

Content Editors and Batch Editors can save drafts and submit them for review. Admins can review and approve submitted content. Only a Super Admin can publish it to the public website. Draft or approved content is not shown publicly until published. The homepage omits empty CMS sections; its Events feature appears only when an upcoming published event exists.

Gallery uploads use Payload's `media` collection and write to `media/` on the application server. Other content often refers to images by HTTPS URL or a path under `public/`. Preserve `media/` and the MongoDB data when moving hosts; a fresh checkout does not restore them.

The contact form saves enquiries in the CMS `enquiries` collection. It does not send email. CMS email delivery is disabled, and the forgot-password and reset-password API routes are disabled. Keep at least one working Super Admin account and plan account recovery before handover.

## Build and deploy

1. Provide the production environment variables to the host. Use an HTTPS origin for `PAYLOAD_PUBLIC_SERVER_URL` with no path or trailing query. Keep secrets out of Git and browser code.
2. Restore or connect the production MongoDB database. Restore the `media/` directory to persistent storage if uploads exist. A host with an ephemeral filesystem needs a persistent file storage arrangement before Gallery uploads can be relied on.
3. From the project root, run:

   ```bash
   npm ci
   npm run typecheck
   npm run build
   npm run start
   ```

4. Check the public home page, `/admin` sign-in, a published news or project page, gallery images, and a contact enquiry. Confirm that the enquiry appears in `/admin` and that the production domain matches `PAYLOAD_PUBLIC_SERVER_URL`.

The site uses Next.js App Router. Public routes are under `app/(site)/`, Payload admin and API routes under `app/(payload)/`, shared components under `components/`, and static files under `public/`. Global styles are in `app/globals.css`. `next.config.ts` sets security headers; `proxy.ts` handles legacy redirects and the content security policy.

## Work for the new maintainer

1. Bring up the site with the transferred database and uploads, then complete the production checks above.
2. Review the content in `/admin`, publish anything that should be live, and confirm dates, links, contact details, and images. Empty homepage sections stay hidden until relevant content is published.
3. Decide whether contact enquiries should also send email. The current implementation only saves them in the CMS; email delivery would require a new integration.
4. Set `NEXT_PUBLIC_MEMBER_PORTAL_URL` if an external member portal is available, then rebuild the site so the header link appears.
5. Establish database and uploaded-file backups and decide who handles publishing, enquiries, and account recovery.

## Before the current owner signs off

- Transfer repository, hosting, DNS, database, and backup access.
- Transfer the production environment values and Super Admin access securely.
- Verify a recent MongoDB backup and a copy of `media/` can be restored.
- Confirm who will monitor enquiries and publish content.
- Run the production checks above on the new maintainer's setup.
