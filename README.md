# UoA Game Developer Guild

The club site uses Next.js and Strapi. Membership uses Neon Postgres and Neon Managed Better Auth.

## Membership

- **/join** lets a new member, returning member or executive applicant verify an email with a one-time code. Neon creates an account on the first successful sign-in. The site saves unfinished form answers in the current tab.
- **/account** shows membership status, dates, days remaining, fee history and executive application progress. Dates include the final day in Auckland. A new profile stays pending until council records a period.
- **/admin** lets authorised council members search registrations, record confirmed fees or waivers, and review executive applications. A correction voids an entry and preserves its history. Notes on fees, corrections and decisions are visible to the member. Approving an executive application grants no administrative access.

The site collects no money or bank details. The form records a duration preference. The council form suggests NZ$5 for one semester or NZ$9 for two. Its January and July start dates are editable.

### Environment and database

1. Install dependencies with `npm ci`. Use Node 24 for the included test runner.
2. Copy the variable names in `.env.example` into a private `.env.local`. Keep the Strapi settings for events. An authenticated Neon CLI can populate the database and Auth URLs with `neon env pull` in a linked checkout. Generate a separate random `NEON_AUTH_COOKIE_SECRET` of at least 32 characters per environment. Keep it stable across restarts. All credentials stay on the server.
3. For a **fresh database only**, enable Managed Better Auth before applying [the migration](db/migrations/001_guild.sql) once in a transaction as the database owner. Use the direct database URL for migrations and the pooled URL for the site. The linked GDG production branch already has the migration.
4. Enable email signup, sign-in and verification by code in Neon. Authorise the site origin. The shared sender works for testing. Follow [Neon’s production checklist](https://neon.com/docs/auth/production-checklist) for a dedicated SMTP sender and production domain configuration before opening public registration.

Council access requires the current, verified Neon email to match a row in `guild.guild_admins`. To authorise another officer, a database owner can run the following with the officer’s actual address.

```sql
insert into guild.guild_admins (email)
values (lower('officer@example.org'))
on conflict do nothing;
```

Remove that address from the same table to revoke access. The site checks the allowlist on every protected request. The browser cannot assign roles or confirm fees. The server scopes each database transaction to the verified user and the restricted `gdg_site` role.

### Verification

Run `npm test`, `npm run lint` and `npm run build`. The additional SQL test runs against an **empty, disposable local Postgres database** with permission to create roles and the `btree_gist` extension. It creates a minimal test identity table, applies the migration, checks access and corrections, then rolls back.

```sh
createdb gdg_local_checks
psql -X -d gdg_local_checks -f tests/membership.sql
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
