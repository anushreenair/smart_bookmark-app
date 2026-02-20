# Markd — Smart Bookmark Manager

A production-ready bookmark manager built with Next.js 15, Supabase, and Tailwind CSS.

## Features

- 🔐 Google OAuth authentication (Supabase Auth)
- 🔖 Add bookmarks with title + URL
- 🔒 Private bookmarks — each user only sees their own
- ⚡ Real-time sync across tabs (Supabase Realtime)
- 🗑️ Delete your own bookmarks
- 🌐 Deployed on Vercel

## Tech Stack

- **Next.js 15** (App Router)
- **Supabase** (Auth, PostgreSQL, Realtime)
- **Tailwind CSS**
- **TypeScript**

---

## Setup Guide

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd smart-bookmark-app
npm install
```

### 2. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Go to **SQL Editor** and run the SQL from `supabase/migration.sql`.
3. Go to **Authentication → Providers → Google** and enable Google OAuth.
   - You'll need a Google OAuth Client ID & Secret from [Google Cloud Console](https://console.cloud.google.com/).
   - Set the **Authorized redirect URI** in Google Console to: `https://<your-supabase-project>.supabase.co/auth/v1/callback`

### 3. Set Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase: **Settings → API**.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

1. Push your code to a public GitHub repo.
2. Go to [vercel.com](https://vercel.com) and import the repo.
3. Add environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.

After deploying, update your **Supabase Auth → URL Configuration**:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/auth/callback`

Also update **Google Cloud Console** Authorized redirect URIs to include your Vercel domain.

---

## Problems Encountered & Solutions

### 1. Realtime not firing for new rows
**Problem**: The Supabase Realtime subscription was not receiving `INSERT` events.  
**Solution**: The `bookmarks` table must be added to the `supabase_realtime` publication. This is included in `migration.sql`: `ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks`.

### 2. Duplicate items on realtime insert
**Problem**: Since we optimistically update state AND receive a realtime event for our own insert, bookmarks were duplicated.  
**Solution**: Added a deduplication check in the realtime handler: `const exists = prev.some((b) => b.id === payload.new.id)`.

### 3. Cookie handling in Next.js 15 server components
**Problem**: `cookies()` is now async in Next.js 15, causing type errors.  
**Solution**: Updated the Supabase server client to use `await cookies()` and made the `createClient` function async.

### 4. OAuth redirect loop on Vercel
**Problem**: After deploying, the Google OAuth redirect went to `localhost` instead of the production URL.  
**Solution**: Configured Supabase's **Site URL** and **Redirect URLs** in the Auth settings to use the Vercel production domain, and added the Vercel domain to Google Cloud Console's authorized redirect URIs.

### 5. Row Level Security blocking inserts
**Problem**: After enabling RLS, inserts failed with a permission error.  
**Solution**: Added explicit RLS policies for SELECT, INSERT, and DELETE that check `auth.uid() = user_id`.

---

## Project Structure

```
smart-bookmark-app/
├── app/
│   ├── auth/callback/route.ts   # OAuth callback handler
│   ├── bookmarks/page.tsx       # Protected bookmarks page
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                 # Landing / login page
├── components/
│   ├── BookmarksClient.tsx      # Realtime bookmark manager
│   └── LoginButton.tsx          # Google OAuth button
├── lib/
│   └── supabase/
│       ├── client.ts            # Browser Supabase client
│       ├── server.ts            # Server Supabase client
│       └── middleware.ts        # Session middleware
├── supabase/
│   └── migration.sql            # Database schema + RLS policies
├── middleware.ts                 # Route protection
└── .env.local.example
```
