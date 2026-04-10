# Senior Code Review — feitsma-starter

**Date:** April 2026  
**Reviewer:** Senior  
**Status:** ⚠️ **ISSUES FOUND — MUST FIX BEFORE USING ON PRODUCTION**

---

## 🔴 CRITICAL ISSUES

### 1. **Pool Size Too High for Supabase Pooler**
- **Location:** `src/payload.config.ts:53`
- **Issue:** `max: 10` connections
- **Problem:** Transaction pooler (pooler.supabase.com:6543) has strict connection limits. When multiple serverless functions run simultaneously (e.g., Vercel builds + local dev + preview deploys), each creates its own pool instance. 10 connections × 3+ concurrent processes = "Max client connections reached" error.
- **Recommendation:** Use `max: 3` for all environments.
- **Why:** Payload doesn't need many connections. Transaction pooler is already multiplexing connections. Extra pool connections just waste Supabase limits.

**Fix:**
```typescript
pool: {
  connectionString: process.env.DATABASE_URL,
  max: 3,  // Changed from 10
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 10_000,
  allowExitOnIdle: true,
}
```

---

### 2. **`push: true` in Production (Database Schema Drift Risk)**
- **Location:** `src/payload.config.ts:58`
- **Issue:** `push: true` enabled in config
- **Problem:** 
  - `push: true` auto-syncs schema on every dev server start (good for local dev)
  - On Vercel, `push: true` runs during build, which can cause:
    - Race conditions if multiple builds run in parallel
    - Silent schema changes with no audit trail
    - Impossible to rollback
    - No way to version changes
  - Payload's own docs recommend migrations for production
- **Recommendation:** Use migrations for all non-dev environments.
- **Why:** Migrations are reproducible, auditable, and versioned. You can rollback if needed.

**Fix:**
- Keep `push: true` for local dev (convenient)
- Set `push: false` and use `prodMigrations` for production
- Update vercel-build script to run migrations first

**Implementation:**
```typescript
const isProd = process.env.NODE_ENV === 'production'

db: postgresAdapter({
  pool: { ... },
  push: !isProd,  // true for local dev, false for prod
  prodMigrations: isProd ? migrations : undefined,
})
```

And in `package.json`:
```json
"vercel-build": "cross-env NODE_OPTIONS=--no-deprecation payload migrate && next build"
```

---

### 3. **Missing Migrations Directory**
- **Issue:** No `src/migrations/` folder created
- **Problem:** Can't run migrations if directory doesn't exist
- **Fix:** Create the directory and add a stub migration

---

### 4. **Missing `pg` Dependency for Production Migrations**
- **Location:** `package.json`
- **Issue:** Pre-migration scripts need `pg` package, but it's not explicitly listed
- **Problem:** 
  - Payload's `@payloadcms/db-postgres` has `pg` as a transitive dependency
  - If lockfile changes and `pg` is no longer pulled transitively, production builds fail with `Cannot find module 'pg'`
  - Supabase environment has strict dependency isolation
- **Recommendation:** Add `pg` as explicit dependency
- **Why:** Critical for production stability. Vercel builds will fail silently if this breaks.

**Fix:**
```json
"dependencies": {
  ...
  "pg": "^8.11.0"
}
```

---

### 5. **Honeypot Validation Missing in Form Handlers**
- **Location:** Not implemented (future forms)
- **Issue:** No spam protection
- **Recommendation:** When adding form submissions, include honeypot validation:

```typescript
// .refine() validates that an optional field is EMPTY
website: z.string().optional().refine((val) => !val, {
  message: 'Spam detected'
})
```

**Why:** A form with only `.optional()` is NOT validated — a bot just omits the field. `.refine()` enforces it must be empty.

---

## 🟡 HIGH-PRIORITY ISSUES

### 6. **Media Collection Upload Directory Not Created**
- **Location:** `src/collections/Media.ts:12-13`
- **Issue:** `staticDir: 'media'` but directory doesn't exist
- **Problem:** First upload might fail because the directory needs to exist
- **Fix:** Create `/media` directory in root

```bash
mkdir -p media
```

Or add to `.gitkeep` so directory is tracked:
```bash
touch media/.gitkeep
```

---

### 7. **No Supabase RLS Automation**
- **Location:** Documentation only (SETUP.md)
- **Issue:** RLS must be enabled manually via SQL after first `pnpm dev`
- **Problem:** 
  - Easy to forget
  - Supabase sends warning emails if you don't
  - Not enforced anywhere
- **Recommendation:** Add a script that users can run to enable RLS
- **Why:** Reduces setup friction and ensures security posture

---

### 8. **Missing NEXT_PUBLIC_SERVER_URL Validation**
- **Location:** `src/payload.config.ts:49`
- **Issue:** No validation that `NEXT_PUBLIC_SERVER_URL` is set
- **Problem:** Payload silently falls back to `undefined` if not provided, breaking admin panel routes
- **Fix:**

```typescript
if (!process.env.NEXT_PUBLIC_SERVER_URL) {
  throw new Error('NEXT_PUBLIC_SERVER_URL is required')
}
```

---

### 9. **Image Quality Optimization Not Set**
- **Location:** `next.config.ts`
- **Issue:** No `imageOptimization` or `quality` settings
- **Problem:** Could serve uncompressed or low-quality images. Next.js has defaults but they're not explicit.
- **Recommendation:**

```typescript
images: {
  remotePatterns: [...],
  minimumCacheTTL: 60,
  quality: 75,  // Explicit quality for optimized images
}
```

---

### 10. **Lexical Editor Without FixedToolbarFeature**
- **Location:** `src/payload.config.ts:60`
- **Issue:** Editor doesn't specify toolbar configuration
- **Problem:** Clients see no toolbar buttons by default (must use keyboard shortcuts)
- **Recommendation:** Add `FixedToolbarFeature()` to show formatting buttons

```typescript
editor: lexicalEditor({
  features: [
    FixedToolbarFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    // ... etc
  ]
})
```

**Why:** Clients can't use rich text if they don't see the buttons.

---

## 🟢 RECOMMENDATIONS (Nice-to-Have)

### 11. **Email Adapter Not Configured**
- **Note:** Email (password resets, notifications) isn't set up
- **When needed:** Only when emails are required (password resets, contact forms)
- **Options:** Resend (free tier), SendGrid, or others
- **Action:** Document in SETUP.md that email config is optional at startup

---

### 12. **Google Analytics Optional**
- **Note:** GA ID is in `.env.example` but no client-side implementation
- **When needed:** When analytics are required
- **Action:** Add a GoogleAnalytics component to `src/components/` and optional import in layout

---

### 13. **SEO Metadata**
- **Location:** `src/app/layout.tsx`
- **Issue:** Generic "Project" title
- **Recommendation:** Either keep generic for template, or document that projects should customize immediately

---

## ✅ WHAT'S GOOD

- ✅ `.env.example` is complete and clear
- ✅ `.gitignore` properly excludes `.env` files
- ✅ `vercel.json` has correct framework declaration
- ✅ PostgreSQL connection validation is present (DATABASE_URL, PAYLOAD_SECRET)
- ✅ Users collection has proper role-based access control
- ✅ Media collection supports multiple MIME types
- ✅ Documentation (README.md + SETUP.md) is thorough
- ✅ Git structure is clean (2 commits, clear messages)
- ✅ TypeScript is properly configured
- ✅ Tailwind is ready to go
- ✅ Payload admin panel routes are correct
- ✅ API routes use Payload's built-in handler (not custom)

---

## FIX PRIORITY

**MUST FIX (before first use):**
1. Pool size: `max: 10` → `max: 3`
2. Add `pg` explicit dependency
3. Create `/media` directory
4. Add migrations directory
5. Add NEXT_PUBLIC_SERVER_URL validation
6. Fix `push: true` for production

**SHOULD FIX (before deploying to production):**
7. Add Lexical toolbar configuration
8. Add image quality settings in next.config
9. Document RLS setup script

**OPTIONAL (can add later):**
10. Email adapter
11. Google Analytics
12. Honeypot validation (when forms are added)

---

## Testing Checklist Before Production

- [ ] **Local dev**: `pnpm install && pnpm dev` starts without errors
- [ ] **Admin panel**: `/admin` loads and you can create first user
- [ ] **Media upload**: Can upload image to Media collection, alt text is required
- [ ] **RLS enabled**: Supabase SQL shows all public tables have RLS = true
- [ ] **Database URL**: Verify connection string uses port 6543 (Transaction pooler), not 5432
- [ ] **Build test**: `pnpm build` succeeds without warnings
- [ ] **Git clean**: `git status` shows no untracked files or uncommitted changes
- [ ] **No console errors**: Browser console is clean
- [ ] **Pool size**: Verify `max: 3` in payload.config.ts
- [ ] **Production env vars**: All vars from `.env.example` can be set in Vercel

---

## Estimated Fix Time

**Critical issues:** 15 minutes  
**High-priority issues:** 30 minutes  
**Documentation updates:** 10 minutes

**Total:** ~45 minutes to make this production-ready

---

## Verdict

**Grade: B+ (Good foundation, critical fixes needed)**

The structure is sound and documentation is excellent. The issues found are all fixable and don't represent architectural problems — they're configuration oversights that will bite you once you deploy. Fix the critical issues before using this template on the first real project.

After fixes, this will be an excellent boilerplate for future Feitsma projects.
