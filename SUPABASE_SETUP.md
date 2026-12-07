# Supabase setup

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. Open **Authentication -> Users -> Add user**, create an admin email/password.
   This is the login used at `https://technical.atharteam.org/#admin`.
4. Open **Project Settings -> API** and copy:
   - Project URL
   - `anon` public key
5. Add them to the GitHub repo secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Re-run the **Deploy to GitHub Pages** workflow.

The public form can only insert rows. Reading and updating submissions requires
the admin login.
