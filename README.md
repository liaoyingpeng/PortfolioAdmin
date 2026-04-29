# Portfolio Admin Dashboard

Independent Next.js admin dashboard for managing portfolio projects stored in Supabase.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase
- Server Actions for create, update, and delete

## Supabase Setup

1. Create `.env.local` from `.env.example`.
2. Fill in your Supabase project URL and key.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.

```bash
cp .env.example .env.local
```

For local no-login admin use, `SUPABASE_ANON_KEY` works with the temporary RLS policies in `supabase/schema.sql`.
For a private server-side admin key, set `SUPABASE_SERVICE_ROLE_KEY` and keep it out of client code.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Verification

```bash
npm run lint
npm run build
```

## Future Auth

The project keeps authorization behind `src/lib/auth/guard.ts`. Replace `requireAdmin()` with Supabase Auth or another RBAC check when login is added.
