# StudyDrop

StudyDrop is a distraction-free personal notes saver inspired by the speed of sending yourself a message, but designed only for productivity. It uses Next.js, React, Tailwind CSS, and Supabase for auth, database, and image storage. This repo now also includes a standalone Express backend folder for Render deployment.

## What is included

- Email/password and Google login with Supabase Auth
- Subject folders with create, rename, and delete
- Chat-style folder feed for notes, reminders, links, images, and checklists
- Fast composer with Enter-to-save, Shift+Enter newline, drag-and-drop image upload, and paste-from-clipboard image capture
- Search and filters across folders, note types, pinned items, favorites, reminders, and date
- Pin, favorite, edit, delete, copy, and reminder-complete actions
- Dashboard with recent folders, recent notes, pinned notes, and pending reminders
- Settings page with theme toggle, export, profile overview, and sync summary
- Supabase SQL schema and seed helper
- Starter workspace generation for new users

## Stack

- Next.js App Router
- React 19
- Tailwind CSS
- Supabase Auth + Postgres + Storage

## Project structure

```text
studydrop/
├── app/
│   ├── (app)/
│   │   ├── dashboard/
│   │   ├── folders/[folderId]/
│   │   ├── search/
│   │   └── settings/
│   ├── auth/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   ├── dashboard/
│   ├── folders/
│   ├── layout/
│   ├── notes/
│   ├── providers/
│   ├── search/
│   ├── settings/
│   └── ui/
├── lib/
│   ├── supabase/
│   ├── constants.ts
│   ├── note-utils.ts
│   ├── types.ts
│   └── utils.ts
├── backend/
│   ├── src/server.js
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── render.yaml
├── supabase/
│   ├── schema.sql
│   └── seed.sql
├── .env.example
├── package.json
└── README.md
```

## 1. Create a Supabase project

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the SQL editor and run [`supabase/schema.sql`](/Users/vijethmd/Documents/Playground/supabase/schema.sql).
3. In Supabase Auth:
   - Enable Email auth
   - Enable Google provider if you want Google login
4. In Google OAuth settings, add your local and deployed redirect URLs:
   - `http://localhost:3000/dashboard`
   - your deployed domain `/dashboard`
5. Copy your project URL and anon key.

## 2. Configure environment variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 3. Install and run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 4. Seed sample data

The app already auto-creates default subject folders and a couple of starter notes when a brand-new user signs in for the first time.

If you want richer sample data, create a user first, then run this in Supabase SQL editor:

```sql
select public.seed_studydrop_demo('YOUR_USER_UUID_HERE');
```

## 5. Deployment

### Frontend on Vercel

- Root directory: repo root
- Framework: Next.js
- Build command: `npm run build`
- Start command: `npm run start`
- Environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Backend on Render

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `PORT`
  - `NODE_ENV`
  - `FRONTEND_URL`
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`

The frontend still works directly with Supabase today. The new `backend/` service gives you a proper Render backend root and a clean place to add protected server-side APIs next.

## Notes on behavior

- The app is single-user in the product sense, but each authenticated account gets its own isolated workspace.
- Image attachments are uploaded to the `note-attachments` Supabase storage bucket.
- Notes are soft-deleted with `deleted_at`, which makes future trash/recover features easy to extend.
- Folder drafts are cached in local storage to make quick capture more forgiving.

## Suggested next upgrades

- Add server-side protected routes with Supabase SSR helpers
- Add a real trash view and archive page
- Add markdown rendering
- Add push notifications for reminders
- Add PWA install/offline sync support
