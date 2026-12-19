# Deployment (Vercel + Supabase)

## 1. Push the code
Push this folder to a GitHub/GitLab/Bitbucket repository.

## 2. Import into Vercel
1. <https://vercel.com/new> → import the repository. Framework preset: **Next.js** (auto-detected).
2. Add **Environment Variables** (Production + Preview):

| Variable | Example | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ…` (anon key) | yes |
| `NEXT_PUBLIC_SITE_URL` | `https://deutschmaster.app` | yes (SEO, sitemap) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `hello@deutschmaster.app` | recommended |
| `NEXT_PUBLIC_ADSENSE_CLIENT` + `NEXT_PUBLIC_ADSENSE_SLOT_*` | see ADSENSE.md | optional |

3. Deploy. Then add your custom domain under **Settings → Domains**.

`NEXT_PUBLIC_*` values are baked in at build time — **redeploy after changing them**.

## 3. Production checklist
- [ ] Finish a lesson, reload: XP and lesson progress persist (saved on the device).
- [ ] Settings → Reset progress clears it.
- [ ] `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` load.
- [ ] Submit the sitemap in Google Search Console.
- [ ] Privacy policy and terms reviewed for your jurisdiction; contact email set.
- [ ] Have a native speaker review `supabase/seed/vocabulary.csv`.

## 4. Online-only behaviour
- Lesson content loads live from Supabase; nothing is stored for offline use. Learning progress is saved on the learner's device (browser storage or the Android app's private storage).
- If the connection drops, a full-screen *“Internet connection required. Please reconnect to continue learning.”*
  message appears; it disappears automatically when the connection returns.
- `public/sw.js` never caches. It only shows the same message if a page is opened without a connection
  (and deletes any caches an older version might have left).

## 5. Performance notes
- Static pages (landing, grammar, gender, legal) are pre-rendered and served from Vercel's CDN.
- Charts are loaded lazily; each page ships roughly 100–270 kB of JavaScript on first load.
- Fonts are self-hosted (no Google Fonts request).
