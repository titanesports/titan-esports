# TITAN ESPORTS — Free deployment guide

This project is a responsive Free Fire community tournament website. It uses GitHub Pages for static hosting and Supabase for database + admin sign-in.

## 1) Create your free Supabase backend
1. Open https://supabase.com/ and create a project.
2. In the project, open **SQL Editor → New query**.
3. Copy all of `supabase_schema.sql` into the editor and run it.
4. Open **Project Settings → API**. Copy the Project URL and the `anon` / publishable public key.
5. Open `app.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_PUBLIC_KEY`
   with your project's values. Never put a `service_role` or secret key in browser code.

## 2) Create your admin login
1. In Supabase, open **Authentication → Users → Add user**.
2. Create an admin email and a strong unique password. Keep these private; do not share them with players.
3. Copy the new user's UUID from the Users page.
4. Open SQL Editor and run this, replacing the UUID:
   `insert into public.profiles (id, role) values ('YOUR-ADMIN-USER-UUID', 'admin') on conflict (id) do update set role = 'admin';`
5. Admin sign-in is available from the website's **Admin Login** button.

## 3) Publish free with GitHub Pages
1. Sign in at https://github.com/ and create a new **public** repository named `titan-esports`.
2. Upload `index.html`, `style.css`, `app.js`, and `supabase_schema.sql` (you can also upload this guide).
3. Open repository **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your URL will look like:
   `https://YOUR-GITHUB-USERNAME.github.io/titan-esports/`

## 4) Test before sharing
- Open the website link on your phone.
- Admin Login: sign in with the account you created.
- Add a test tournament, then check that it appears on the public page.
- Submit a test registration and check the Admin Dashboard registration list.
- Publish a test result and check Results + Leaderboard.
- Remove test data before announcing the site.

## Important safety and privacy notes
- Do not ask players for game passwords, OTPs, payment PINs, or sensitive identity documents.
- The public registration form collects contact details and game UIDs. Only collect what is necessary, tell players why it is collected, restrict access, and delete it when no longer needed.
- This starter does not collect or process payments. The Paid Entry label/fee is informational only. Do not accept entry payments or offer cash prizes until an adult has checked applicable local laws, platform/game rules, age requirements, and any tax or consumer obligations. Do not add betting, wagering, or random cash-prize mechanics.
- Do not publish room IDs/passwords publicly; share them only with eligible registered participants through a suitable private channel.
- Supabase and GitHub free-tier limits and terms can change. Check current provider terms before launch.

## Files
- `index.html` — page structure
- `style.css` — responsive black/red esports theme
- `app.js` — tournament, registration, results, leaderboard, and admin logic
- `supabase_schema.sql` — database tables and access policies
