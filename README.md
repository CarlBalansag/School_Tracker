# Sac State CS Roadmap

React/Vite roadmap for BS Computer Science progress tracking. Public visitors can view the roadmap, course sources, and progress. The admin account can log in with Supabase to update statuses and notes.

## Local Setup

```bash
npm install
npm run dev
```

Create a `.env` file from `.env.example`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

The app still renders without Supabase env vars, but login and saving are disabled.

## Supabase Setup

1. Create a Supabase project.
2. Open **SQL Editor**.
3. Run the SQL from `supabase-schema.sql`.
4. Go to **Authentication > Users** and create the admin user.
5. Go to **Authentication > Sign In / Providers > Email** and turn off public signups if only the admin account should exist.
6. Go to **Project Settings > Data API** and copy the base project URL, without `/rest/v1/`.
7. Go to **Project Settings > API Keys** and copy the publishable key.
8. Put those values in `.env`.

The publishable key is safe to use in the browser when Row Level Security is enabled. The SQL allows public reads, while only authenticated users can insert, update, or delete progress.

If you already ran an older version of the SQL, run the latest file again. It adds the `note` column and reset/delete policy.

## GitHub Pages

This repo includes `.github/workflows/deploy.yml`. To use it:

1. Push the project to a GitHub repository.
2. In GitHub, go to **Settings > Pages**.
3. Set **Build and deployment** to **GitHub Actions**.
4. Go to **Settings > Secrets and variables > Actions > Variables**.
5. Add repository variables:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

6. Push to `main` or run the workflow manually.

The Vite config uses `base: './'`, so the built files work from a GitHub Pages project path.

## Verify Before Publishing

```bash
npm run build
```

Check the site on desktop and mobile widths. The prerequisite map is intentionally horizontally scrollable on small screens.

## Sources

- Sac State BS Computer Science catalog
- Sac State course catalog
- ASSIST CRC to Sac State major agreement
- Sac State class schedule

This is an unofficial planning tool. Verify requirements with the Sac State catalog, ASSIST, and an academic advisor.
