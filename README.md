# Compass

A personal life dashboard: health (weight, water, supplements, skincare, gym), money (budget, expenses, debts), tasks and events, and the 12-week AI engineer roadmap. Static site on GitHub Pages, sign-in and data on Supabase.

## Setup (about 10 minutes)

1. **Create a Supabase project** at supabase.com (the free plan is fine).
2. **Create the tables:** in Supabase, open SQL Editor, paste all of `schema.sql`, and press Run. Row level security means only your account can read or write your rows.
3. **Create your login:** Authentication > Users > Add user > Create new user. Use your email and a strong password, and tick "Auto confirm user".
4. **Turn off public sign-ups:** Authentication > Sign In / Providers > uncheck "Allow new users to sign up". Then nobody else can make an account.
5. **Add your keys:** Project Settings > API (or Data API). Copy the Project URL and the `anon` public key into `config.js`. The anon key is meant to be public; the security comes from step 2 and step 4. Never put the `service_role` key here.
6. **Add your site to Supabase:** Authentication > URL Configuration > Site URL = `https://subhashbudati7.github.io/compass/`.
7. Commit `config.js` and push. GitHub Pages redeploys in about a minute.

Without keys in `config.js` the site runs in demo mode and saves to that browser only.

## Files

- `index.html`, `styles.css`, `app.js`: the app (no build step)
- `config.js`: your Supabase URL and anon key
- `schema.sql`: tables and security policies
