# Supabase setup

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it. This creates:
   - `submissions` — classification questionnaire responses (public insert, admin read/update/delete).
   - `classifications` — the directions shown in the questionnaire; admins can edit/delete them.
   - `requirements` + `projects` + `project_requirements` — the shared requirement list and the project list; admins can add/change/delete all of them.
   - `project_submissions` — signups from the projects form.
   - `app_settings` — holds `form_mode`. Set to `classification` or `projects`.
   
   The seed inserts the six classifications, the twelve requirements and the ten projects once.
   Seeds are skipped if the tables already have rows, so admin edits are not overwritten.
3. Open **Authentication -> Users -> Add user**, create an admin email/password.
   This is the login used at `https://technical.atharteam.org/#admin`.
4. Open **Project Settings -> API** and copy:
   - Project URL
   - `anon` public key
5. Add them to the GitHub repo secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Re-run the **Deploy to GitHub Pages** workflow.

The public form can only insert rows and read the catalog/settings. Reading and
changing submissions, catalog entries, signups and the form mode requires the
admin login. Inside the admin panel, the card at the top switches which form
visitors see; switching requires typing `yes` to confirm.
