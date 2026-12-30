# CareCircle

CareCircle is a small shared website for adult siblings who are looking after an ageing parent. Everyone in the family can see the same tasks and the same list of doctors, pharmacies, and neighbours, so care does not live in one person's WhatsApp thread.

## Why this exists

When a parent needs more help, the work often falls on whoever happens to be free that day. One sibling books the clinic visit, another buys the tablets, and a third never hears about either. CareCircle gives the family one calm place to write those jobs down and to keep the important phone numbers together.

## Features

- Create an account with email and password
- Start a care circle, or join one with a 6-character code
- Share tasks with an assignee, an optional due date, and a record of who completed each task
- Share contacts with a name, role, phone number, and notes
- Edit or delete a task or contact, reopen a completed task, and filter tasks by open, mine, overdue, or done
- Call a saved phone number from the contacts list
- See circle members, leave a circle, and let the owner rename the circle or make a new join code

## Screenshots

Add screenshots here after the first deploy:

- Sign in
- Create a circle and copy the join code
- Tasks
- Contacts

## Architecture

```
Browser
  → Next.js page or server action
    → Supabase Auth (who is signed in)
    → Supabase Postgres with Row Level Security
      → only rows for circles the signed-in person belongs to
```

The browser never talks to the database with a secret key. Every change goes through a server action, which checks the signed-in user again and validates the form with Zod.

## Getting started

You need Node.js 20 or newer, and a free Supabase project. No credit card is required.

1. Clone this repository and install packages:

```bash
git clone https://github.com/Bibekkary/CareCircle.git
cd CareCircle
npm install
```

2. Create a free project at [https://supabase.com](https://supabase.com).

3. In the Supabase dashboard, open **SQL Editor**, paste the contents of `supabase/migrations/202612300001_init.sql`, and run it. That creates the tables and the security rules.

4. Open **Project Settings → API**. Copy the Project URL and the `anon` `public` key. Do not copy the `service_role` key.

5. Copy the example env file and paste those two values:

```bash
cp .env.example .env.local
```

6. In **Authentication → URL Configuration**, set:

- Site URL: `http://localhost:3000` while developing, or your Vercel URL after deploy
- Redirect URLs:
  - `http://localhost:3000/**`
  - `https://your-app.vercel.app/**`

7. If new accounts cannot sign in until they click an email link, open **Authentication → Providers → Email** and turn off **Confirm email** while you are testing. You can turn it back on later.

8. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`supabase/seed.sql` is only for a local Supabase stack. It is not for production.

## Database and security

Each family circle has members. A person can read or change tasks and contacts only when they belong to that circle.

Row Level Security is switched on for every table. The helper `is_circle_member(circle_id)` checks whether the signed-in user is in that circle. Policies use that helper so one family cannot see another family's rows.

Creating a circle and joining by code go through database functions, because a person is not a member yet at the moment they create or join. Join codes are 6 characters and skip look-alike letters such as `0`, `O`, `1`, and `I`.

The app uses only two public settings:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

The service role key must never be placed in this repo or in Vercel for this app.

## Testing

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

GitHub Actions runs the same checks on every push and pull request.

For a click-through check on a live site, follow [MANUAL_TESTING.md](MANUAL_TESTING.md).

## Deploy to Vercel

1. Push this repository to GitHub.
2. Open [https://vercel.com](https://vercel.com) and sign in with GitHub. The free Hobby plan is enough.
3. Import the CareCircle repository.
4. Add these environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy.
6. Copy the Vercel URL, then go back to Supabase **Authentication → URL Configuration** and set:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`

If you later add a custom domain, add that domain to the same Supabase URL list.

## Limitations and next steps

This first version stays small on purpose. It does not send notifications, store files, or sync a calendar. The join-code rate limit lives in server memory, so a production setup with more than one server should move that limit to a shared store.

A useful next step is optional email reminders. That would need a mail service, so it is left out of this version.
