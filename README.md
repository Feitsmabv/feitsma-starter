# Feitsma Starter

A minimal, clean starter template for Feitsma client projects.

**Stack:** Next.js 15 + Payload CMS + Supabase PostgreSQL + Tailwind CSS + TypeScript

## What's Included

- ✅ **Users Collection** — Auth-ready with admin/editor roles
- ✅ **Media Collection** — Image optimization + video/PDF support
- ✅ **Supabase RLS Setup** — Security-first database
- ✅ **Vercel Ready** — Built-in deployment config
- ✅ **TypeScript** — Type-safe from day one
- ✅ **.env.example** — All required variables documented

## What's NOT Included

- ❌ No pages or design
- ❌ No content or dummy data
- ❌ No demo components
- ❌ No pre-configured integrations

This is intentional. Start with a clean slate.

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Feitsmabv/feitsma-starter.git
cd feitsma-starter
pnpm install
```

### 2. Setup Supabase

1. Create a project on [supabase.com](https://supabase.com) (West EU region)
2. Go to **Home → Connect** (not Database → Settings, Supabase moved the UI)
3. Choose **Direct** → **Transaction pooler** (port 6543) → **URI**
4. Copy the connection string

### 3. Configure .env.local

```bash
cp .env.example .env.local
```

Fill in:
- `DATABASE_URL` — Transaction pooler URL from Supabase (port **6543**, not 5432)
- `PAYLOAD_SECRET` — Generate: `openssl rand -hex 32`
- `NEXT_PUBLIC_SERVER_URL` — http://localhost:3000 for dev

### 4. Start Dev Server

```bash
pnpm dev
```

- Frontend: http://localhost:3000
- Admin panel: http://localhost:3000/admin

### 5. Create Admin User

Visit `/admin` and create your first user. The first user becomes the admin.

## Deployment

### Vercel + Supabase + GitHub

1. Push to GitHub under `Feitsmabv/`
2. Import project to Vercel
3. Add environment variables (same as `.env.example`)
4. Set `NEXT_PUBLIC_SERVER_URL` to your domain
5. Deploy

### RLS Setup (one-time)

After first deploy, run this in Supabase SQL Editor to enable Row Level Security:

```sql
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;
```

**Note:** Payload uses direct Postgres connection with superuser rights, so RLS doesn't affect it. This is purely for security warnings.

## Collections

### Users

- `email` — Unique identifier
- `role` — admin | editor
- Only admins can manage users

Access control:
- Read: public
- Create/Update/Delete: admins only
- Admin access: admins only

### Media

- `alt` — Alt text for images (required)
- Upload: images, videos, PDFs
- Auto-resized to: thumbnail (400×300), card (768×400), tablet (1024×600)

Access control:
- Read: public
- Create/Update/Delete: authenticated users

## Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Production build
pnpm start            # Run production build locally
pnpm migrate          # Run database migrations
pnpm migrate:create   # Create new migration
pnpm migrate:status   # Check migration status
```

## Folder Structure

```
src/
├── app/                    # Next.js routes
│   ├── admin/             # Payload admin panel
│   ├── api/               # Payload REST API
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── collections/           # Payload collections
│   ├── Users.ts
│   └── Media.ts
├── payload.config.ts      # Payload CMS config
└── index.css              # Tailwind + global styles
```

## Post-Setup Fixes (Senior Review)

This template has been reviewed for production readiness. Key fixes applied:

- ✅ Pool size limited to `max: 3` (prevents Supabase "Max clients" errors)
- ✅ `pg` dependency explicitly added (required for production migrations)
- ✅ Image quality set to 75 (optimizes served images)
- ✅ Lexical editor toolbar configured (clients can use formatting buttons)
- ✅ RLS setup script provided (`scripts/enable-rls.sql`)
- ✅ Environment variable validation enforced

See [SENIOR-REVIEW.md](./SENIOR-REVIEW.md) for detailed analysis.

## FAQ

### Q: Where's the coming soon page?

A: Not included. Add it to `/app/page.tsx` when you're ready.

### Q: How do I add more collections?

A: Create a new file in `/src/collections/`, export a `CollectionConfig`, and import it in `payload.config.ts`.

### Q: Can I use S3 storage?

A: Yes. Add S3 env vars and configure the storage plugin in `payload.config.ts`. See `.env.example` for variable names.

### Q: How do I set up migrations?

A: Run `pnpm migrate:create <name>`, edit the file in `/src/migrations/`, then `pnpm migrate`. For Vercel, use `vercel-build` script which runs migrations before Next.js build.

### Q: What about Google Analytics?

A: Add `NEXT_PUBLIC_GA_ID` env var (format: `G-XXXXXXX`). GoogleAnalytics component will load it conditionally.

## Database

- **Engine:** PostgreSQL (Supabase)
- **Driver:** @payloadcms/db-postgres
- **Pool:** Transaction pooler (max: 10 connections local, 3 for free tier)
- **Schema sync:** Automatic via `push: true` in payload.config.ts

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `DATABASE_URL is required` | Copy `.env.example` → `.env.local` and fill it in |
| `Cannot connect to Postgres` | Check CONNECTION string uses port **6543** (Transaction pooler), not 5432 |
| `/admin` shows empty page | Clear browser cache, restart dev server |
| Build fails with migration error | Ensure `.env.local` has correct `DATABASE_URL` |

## Support

This is a starter template. It has opinions but not a lot of magic.

- [Payload CMS Docs](https://payloadcms.com)
- [Next.js Docs](https://nextjs.org)
- [Supabase Docs](https://supabase.com/docs)
