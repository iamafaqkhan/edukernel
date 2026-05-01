# Edu-Kernel Production Deployment Guide

## Environment Variables

Create a `.env.local` file for development or configure these in Vercel Dashboard for production:

### Required Variables

```bash
# ============================================================
# SUPABASE CONFIGURATION
# Get these from: https://app.supabase.com/project/_/settings/api
# ============================================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Service Role Key (server-side only, NEVER expose to client)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ============================================================
# GEMINI AI CONFIGURATION
# Get API key from: https://ai.google.dev/
# ============================================================
NEXT_PUBLIC_GEMINI_API_KEY=AIzaSyDLw7_V7FcjpUvPhx9pxVfkqC_ha0WjOUc
GEMINI_API_KEY=AIzaSyDLw7_V7FcjpUvPhx9pxVfkqC_ha0WjOUc

# ============================================================
# GOOGLE CLOUD TEXT-TO-SPEECH
# Get API key from: https://console.cloud.google.com/apis/credentials
# ============================================================
GOOGLE_CLOUD_TTS_API_KEY=AIzaSyAODtyLlCBWg2FASAesMzgLuvRw4LdjUSc

# ============================================================
# OPTIONAL: SENTRY ERROR TRACKING
# ============================================================
NEXT_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
SENTRY_AUTH_TOKEN=sntrys_xxxxxxxxxxxxxxxx

# ============================================================
# OPTIONAL: ANALYTICS
# ============================================================
NEXT_PUBLIC_POSTHOG_KEY=phc_xxxxxxxxxxxxxxxx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

## Vercel Deployment Steps

### Step 1: Create Supabase Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Choose organization and project name: `edu-kernel-prod`
4. Set database password (save this securely!)
5. Select region closest to your users (e.g., `US East (N. Virginia)`)
6. Wait for database provisioning (~2 minutes)

### Step 2: Run Database Migrations

**Option A: Using Supabase Dashboard SQL Editor**
1. In Supabase Dashboard, go to SQL Editor
2. Click "New Query"
3. Copy entire contents of `supabase/migrations/001_initial_schema.sql`
4. Run the query

**Option B: Using Supabase CLI (Recommended)**
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

**Option C: Using Migration Script**
```bash
# Create a migration runner script
node scripts/apply-migrations.js
```

### Step 3: Configure Storage Bucket (For Large Files)

```sql
-- Run in Supabase SQL Editor
-- Create storage bucket for large textbook files
INSERT INTO storage.buckets (id, name, public)
VALUES ('textbooks', 'textbooks', false);

-- Set up storage RLS policies
CREATE POLICY "Users can upload own textbooks" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'textbooks' AND auth.uid() = owner);

CREATE POLICY "Users can access own textbooks" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'textbooks' AND auth.uid() = owner);
```

### Step 4: Connect to Vercel

**Method A: Vercel Dashboard (Easiest)**

1. Push code to GitHub/GitLab/Bitbucket
2. Go to https://vercel.com/dashboard
3. Click "Add New Project"
4. Import your `edu-kernel` repository
5. Configure project:
   - Framework: Next.js
   - Root Directory: ./ (or ./edu-kernel if monorepo)
   - Build Command: `next build`
   - Output Directory: `.next`

6. Add Environment Variables:
   - Go to Project Settings → Environment Variables
   - Add all variables from the "Required Variables" section above
   - Set environment to `Production`

7. Click Deploy

**Method B: Vercel CLI**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Initialize project (first time)
vercel

# Deploy subsequent updates
vercel --prod

# With environment variables
vercel --prod -e NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
```

### Step 5: Configure Custom Domain (Optional)

1. In Vercel Dashboard, go to Project → Domains
2. Add your domain: `edu-kernel.com`
3. Follow DNS configuration instructions
4. Enable HTTPS (automatic with Vercel)

### Step 6: Post-Deployment Verification

Run this verification checklist:

```bash
# 1. Test API routes
curl https://your-domain.com/api/transform \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"rawText": "Test content"}'

# 2. Test Supabase connection
# Visit: https://your-domain.com/api/health

# 3. Check AI Tutor
# Open browser console, verify Gemini API calls succeed

# 4. Verify theme switching works
# Toggle themes in sidebar, verify CSS variables update
```

## Security Considerations

### API Key Security

**NEVER commit these to git:**
- `SUPABASE_SERVICE_ROLE_KEY` - Full database access
- `GEMINI_API_KEY` - Can be used to make API calls
- `GOOGLE_CLOUD_TTS_API_KEY` - Billing implications

**Safe to expose (with RLS protection):**
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Limited by RLS policies
- `NEXT_PUBLIC_GEMINI_API_KEY` - Rate limited, monitor usage

### Rate Limiting Setup

Add rate limiting in `vercel.json`:

```json
{
  "functions": {
    "src/app/api/transform/route.ts": {
      "maxDuration": 30
    },
    "src/app/api/speech/route.ts": {
      "maxDuration": 30
    }
  }
}
```

### CORS Configuration

```typescript
// next.config.ts
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: process.env.NEXT_PUBLIC_APP_URL || '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
        ],
      },
    ];
  },
};
```

## Monitoring & Debugging

### Supabase Connection Issues

If you see "Supabase is not configured" in production:

1. Check environment variables in Vercel:
   ```bash
   vercel env ls
   ```

2. Verify Supabase URL format:
   - Correct: `https://abcdefgh12345678.supabase.co`
   - Incorrect: `https://abcdefgh12345678.supabase.co/` (no trailing slash)

3. Test connection:
   ```bash
   curl -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" \
        "$NEXT_PUBLIC_SUPABASE_URL/rest/v1/user_sessions?select=*&limit=1"
   ```

### Gemini API Issues

If AI Tutor fails:
1. Check browser Network tab for 403 errors
2. Verify API key in Google AI Studio: https://ai.google.dev/
3. Check rate limits (default: 60 requests/minute)

### Database Query Performance

Monitor slow queries in Supabase Dashboard → Database → Query Performance

Add indexes if queries are slow:
```sql
CREATE INDEX CONCURRENTLY idx_textbooks_user_created 
    ON uploaded_textbooks(user_id, created_at DESC);
```

## Backup Strategy

### Automated Backups (Supabase)
1. Go to Database → Backups
2. Enable Point-in-Time Recovery (PITR)
3. Set retention period (7-30 days)

### Manual Backup Script
```bash
#!/bin/bash
# backup.sh

SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL"
SUPABASE_KEY="$SUPABASE_SERVICE_ROLE_KEY"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup schema
pg_dump "$SUPABASE_URL" --schema-only > "backup_schema_$DATE.sql"

# Backup data
pg_dump "$SUPABASE_URL" --data-only > "backup_data_$DATE.sql"
```

## Troubleshooting Common Issues

### Build Failures

**Error: "Cannot find module '@google/genai'"**
```bash
npm install @google/genai
```

**Error: "Type error: Object literal may only specify known properties"**
- Check CSS-in-JS properties don't use invalid names like `ringColor`

### Runtime Errors

**"window is not defined" in server components**
- Move browser-only code to `useEffect` or mark component with `"use client"`

**Supabase RLS violations**
- Check user is authenticated before queries
- Verify RLS policies allow the operation

### Performance Issues

**Large Master JSON causing slow queries:**
```typescript
// Don't select entire master_json
const { data } = await supabase
  .from('uploaded_textbooks')
  .select('id, title, concept_count, created_at') // Select specific columns
  .eq('user_id', userId);
```

**3D Scene lagging:**
- Enable Next.js image optimization
- Use `@react-three/drei` `useTexture` with CDN-hosted textures
- Enable `dpr={[1, 2]}` for adaptive resolution

## Production Checklist

- [ ] Database migrations applied
- [ ] RLS policies tested with real user accounts
- [ ] Environment variables set in Vercel
- [ ] Storage bucket created with policies
- [ ] Custom domain configured (optional)
- [ ] Error tracking enabled (Sentry)
- [ ] Analytics configured (PostHog/Plausible)
- [ ] API rate limits configured
- [ ] Backup strategy implemented
- [ ] SSL certificate active
- [ ] Health check endpoint responding
- [ ] AI Tutor responding to queries
- [ ] Theme switching working
- [ ] Progress persistence working

## Support Resources

- **Supabase Docs**: https://supabase.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Gemini API Docs**: https://ai.google.dev/docs

## Emergency Contacts

Keep these handy:
- Supabase Support: https://supabase.com/support
- Vercel Support: support@vercel.com
- Your Database Password: [SECURE STORAGE]
