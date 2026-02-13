# 🚀 Smart Bookmark App

A full-stack bookmark manager built with Next.js (App Router), Supabase, and Tailwind CSS.

Users can log in using Google OAuth, add private bookmarks, delete them, and see real-time updates across multiple tabs.

🔗 Live Demo: https://smart-bookmark-app-blue.vercel.app/

---

## ✨ Features

- 🔐 Google OAuth Authentication (No email/password)
- 🧑 Private bookmarks per user (Row Level Security)
- ➕ Add bookmarks (Title + URL)
- ❌ Delete bookmarks
- ⚡ Real-time updates (sync across tabs instantly)
- 🌐 Deployed on Vercel
- 🛡 Secure database with Supabase RLS policies

---

## 🛠 Tech Stack

- **Frontend:** Next.js (App Router)
- **Backend:** Supabase (Auth, Database, Realtime)
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

---

## 🗂 Database Schema

Table: `bookmarks`

| Column      | Type        | Description                |
|------------|------------|----------------------------|
| id         | uuid       | Primary key                |
| title      | text       | Bookmark title             |
| url        | text       | Bookmark URL               |
| user_id    | uuid       | Linked to authenticated user |
| created_at | timestamptz| Default: now()             |

---

## 🔐 Security (Row Level Security)

RLS is enabled on the `bookmarks` table.

Policies:

- SELECT → `auth.uid() = user_id`
- INSERT → `WITH CHECK (auth.uid() = user_id)`
- DELETE → `auth.uid() = user_id`

This ensures users can only access their own bookmarks.

---

## ⚡ Real-Time Implementation

Supabase Realtime subscriptions are used to listen for:

- INSERT
- DELETE

When changes occur, bookmarks automatically refresh across all open tabs.

---

## 📦 Local Setup

1. Clone repository

```bash
git clone https://github.com/your-username/smart-bookmark-app.git
cd smart-bookmark-app
```
2. Install dependencies
```bash
npm install
```
3.Create .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

4.npm run dev

5. Challenges Faced
1.RLS INSERT policy required WITH CHECK instead of only USING.
2.Column naming issue (created_at typo) caused fetch failure.
3.Google OAuth redirect configuration required correct Supabase callback URL.
4.Handling environment variables properly for production deployment.


Learnings:
Implementing secure authentication flows
Using Row Level Security in production
Handling real-time subscriptions
Deploying full-stack applications with environment variables
Debugging Supabase REST errors

Final Notes
1.This project demonstrates:
2.Secure authentication
3.Database-level access control
4.Real-time data synchronization
5.Production-ready deployment
