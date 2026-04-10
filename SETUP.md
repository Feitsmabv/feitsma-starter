# Feitsma Starter — Setup Guide

Complete step-by-step guide for setting up a new client project from this template.

## Prerequisites

- Node.js 18+ & pnpm
- GitHub account (Feitsmabv org access)
- Supabase account
- Vercel account

## Step 1: Create New Repository

```bash
# Option A: Clone this starter as a new repo
git clone https://github.com/Feitsmabv/feitsma-starter.git your-project
cd your-project
rm -rf .git
git init
git remote add origin https://github.com/Feitsmabv/your-project.git

# Option B: Use GitHub "Use this template" button
# (if available in repo settings)
```

## Step 2: Create Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **New Project**
3. Select organization (or create one)
4. Project name: `your-project` or `client-name`
5. **Region: West EU** (or closest to client)
6. Create a strong database password
7. Wait for setup (2-3 min)

## Step 3: Get Database Connection String

1. Go to **Home** (top-left dashboard)
2. Click **Connect** button (NOT Database → Settings, that view is deprecated)
3. Choose:
   - **Type:** Direct
   - **Method:** Session pooler
   - **Connection string:** Copy the URI
4. The URL should look like:
   ```
   postgresql://postgres.xxxxx:password@aws-region.pooler.supabase.com:6543/postgres
   ```
   **CRITICAL:** Port must be `6543` (Transaction pooler), NOT `5432` (Session pooler causes "Max clients" errors)

## Step 4: Setup Environment

```bash
# Copy example
cp .env.example .env.local

# Edit .env.local
DATABASE_URL=postgresql://postgres.xxxxx:password@aws-region.pooler.supabase.com:6543/postgres
PAYLOAD_SECRET=<generate below>
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

### Generate PAYLOAD_SECRET

```bash
openssl rand -hex 32
# Output: abc123def456...
# Paste into .env.local
```

## Step 5: Install & Run Locally

```bash
pnpm install
pnpm dev
```

### First Run Checklist

- [ ] Dev server starts at http://localhost:3000
- [ ] Admin panel accessible at http://localhost:3000/admin
- [ ] Can see "Feitsma Starter" homepage
- [ ] No database errors in console

### Create First User

1. Visit http://localhost:3000/admin
2. Click **Create Account**
3. Enter email & password
4. First user is automatically **admin**
5. Login

## Step 6: Enable Row Level Security

After the first `pnpm dev`, Payload creates all tables. Enable RLS for security:

1. Go to Supabase dashboard → **SQL Editor**
2. Click **New Query**
3. Paste this:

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

4. Click **Run**
5. Should see "Success. No rows returned."

**Why:** Supabase warns that tables without RLS are public via Data API. Payload ignores RLS (uses superuser connection), so this is purely to silence warnings. No policies needed.

## Step 7: Commit & Push

```bash
git add -A
git config user.name "Your Name"
git config user.email "your@email.com"
git commit -m "Initial project setup from feitsma-starter"
git push -u origin main
```

## Step 8: Setup Vercel

### Link to Vercel

```bash
vercel link --yes --project your-project-lowercase
```

**Note:** Project name must be lowercase.

### Add GitHub Integration

If GitHub connection fails in Vercel:
1. Go to Vercel → **Settings → Git Providers**
2. Click **Connect** for GitHub
3. Authorize Feitsmabv organization
4. Retry `vercel link`

### Set Environment Variables

```bash
vercel env add DATABASE_URL production
# Paste: postgresql://postgres.xxxxx:password@aws-region.pooler.supabase.com:6543/postgres
# Press Enter when prompted for environment

vercel env add PAYLOAD_SECRET production
# Paste: <your 32-byte hex string>

vercel env add NEXT_PUBLIC_SERVER_URL production
# Paste: https://your-domain.be
# (Set up domain in next step first, or use vercel-assigned domain for now)
```

## Step 9: Domain Setup (Combell)

### If using Combell (Belgian host)

1. Go to Combell control panel
2. Select the domain
3. Go to **DNS Zones**
4. Update/create A records:

| Type | Name | Value |
|------|------|-------|
| A | @ (or leave blank) | 76.76.21.21 |
| A | www | 76.76.21.21 |

5. Remove old FTP records if present
6. Keep mail records (autoconfig, autodiscover)
7. DNS propagates in 1-24 hours

### In Vercel

```bash
vercel domains add your-domain.be
vercel domains add www.your-domain.be
```

## Step 10: First Production Deploy

```bash
vercel --prod --yes
```

## Step 11: Create Production Admin Account

1. Wait for Vercel deploy to finish
2. Visit https://your-domain.be/admin
3. Create your admin account

## Adding Collections

Create new Payload collections as needed:

```bash
# 1. Create the collection file
touch src/collections/Projects.ts
```

```typescript
// src/collections/Projects.ts
import { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    // ... more fields
  ],
}
```

```typescript
// In src/payload.config.ts, add to collections array:
import { Projects } from './collections/Projects'

// ...
collections: [Users, Media, Projects],
```

Payload automatically syncs schema to database on next restart.

## Migrations (for production changes)

When changing the schema, use migrations for production:

```bash
# 1. Update payload.config.ts or collection configs
# 2. Generate migration
pnpm migrate:create your_change_name

# 3. Edit the migration file in src/migrations/ if needed
# 4. Test locally
pnpm migrate

# 5. Commit and push
git add src/migrations
git commit -m "Add migration: your_change_name"
git push

# 6. Vercel automatically runs migrations on deploy
```

## S3 Storage (Media uploads to Supabase)

Optional: Store uploads in Supabase S3 instead of local disk.

1. In Supabase → **Storage**
2. Create bucket named `media` (public)
3. Go to **Storage → Settings → S3 Access Keys**
4. Generate new key
5. Add to `.env.local`:

```
S3_ENDPOINT=https://xxxx.supabase.co/storage/v1/s3
S3_BUCKET=media
S3_REGION=eu-west-3
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
```

6. Update `payload.config.ts` to include S3 plugin (see next steps / Payload docs)
7. Restart dev server

## Tips

### Keep it Clean

- No hardcoded text in components
- All content from Payload CMS
- No demo components
- Features added only when needed

### Performance

- Use Tailwind for styling (no inline CSS)
- Images via Media collection with alt text
- Lazy load non-critical content
- Monitor TTFB in Vercel Analytics

### Security

- `DATABASE_URL` has strong password
- `PAYLOAD_SECRET` is cryptographically random
- RLS enabled on all tables
- No console.logs in production
- Environment variables not in git

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "DATABASE_URL is required" | Check `.env.local` exists and has correct URL |
| Cannot connect to Postgres | Verify port is **6543**, not 5432 |
| "Cannot find module '@payloadcms/...'" | Run `pnpm install` |
| Admin panel 404 | Clear browser cache, restart dev server |
| Vercel build fails | Check `.env` vars match `.env.example` keys |
| 404 on all routes after deploy | Run hard refresh (Cmd+Shift+R), not just Cmd+R |
| Payload migration hangs | Kill any existing `pnpm dev` processes, try again |

## Next Steps

1. ✅ You have a working Payload CMS + Next.js + Supabase setup
2. ✅ Admin panel at /admin is live
3. ✅ Database is secure with RLS
4. ✅ Project deployed to Vercel

Now:

1. Add client brand colors to Tailwind config
2. Create collections the client needs to edit
3. Build frontend pages pulling data from Payload
4. Setup Google Analytics (add `NEXT_PUBLIC_GA_ID`)
5. Configure email (Resend, SendGrid, etc.)

Refer to **README.md** for more details on each collection and feature.
