# Google AdSense integration

Ads are **banner-only** and appear only in these slots: dashboard bottom, lesson page bottom (below the
lesson, never inside interactive content), vocabulary page bottom, quiz results page, and the footer. They are
never shown over answers, as pop-ups, as video, or full-screen. Each slot reserves its height so the layout
does not jump when an ad loads. If AdSense is not configured, nothing is rendered.

**Website only:** AdSense is not allowed inside Android apps' WebViews, so banners are hidden in the Android app
(it is detected by `DeutschMasterApp` in the user agent). For in-app ads you would need Google AdMob instead.

AdSense approval is decided by Google and is **not guaranteed**. Sites typically need original, useful content,
clear navigation, a privacy policy and some real traffic.

## 1. Create the account
1. Deploy the site on its final domain first (AdSense reviews the live site).
2. Sign up at <https://adsense.google.com> with the Google account that will receive payments.
3. Add your site domain.

## 2. Site verification
AdSense offers three options; use either:
- **AdSense code snippet**: set `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` in Vercel and redeploy.
  The layout then loads `adsbygoogle.js` with your publisher ID on every page, which is what the review needs.
- **ads.txt**: with the same variable set, `https://YOUR_DOMAIN/ads.txt` is generated automatically:
  `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.

Then click **Verify** / **Request review** in AdSense. Review can take days to weeks.

## 3. Publisher ID and ad units
- **Publisher ID**: AdSense → Account → Account information (`pub-…`). Use it as `ca-pub-…`.
- **Ad units**: AdSense → Ads → **By ad unit** → **Display ads**. Create one *responsive* display unit per placement
  and copy each `data-ad-slot` number:

```
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-1234567890123456
NEXT_PUBLIC_ADSENSE_SLOT_DASHBOARD=1111111111
NEXT_PUBLIC_ADSENSE_SLOT_LESSON=2222222222
NEXT_PUBLIC_ADSENSE_SLOT_VOCABULARY=3333333333
NEXT_PUBLIC_ADSENSE_SLOT_QUIZ_RESULTS=4444444444
NEXT_PUBLIC_ADSENSE_SLOT_FOOTER=5555555555
```

Turn **Auto ads off** in AdSense for this site, so Google doesn't insert extra ads (including in-page,
anchor or vignette formats) outside the allowed slots.

## 4. Code
- `src/app/layout.tsx` loads the AdSense script only when `NEXT_PUBLIC_ADSENSE_CLIENT` is set.
- `src/components/ui.tsx` → `<AdBanner placement="…" />` renders a labelled, responsive `<ins class="adsbygoogle">`
  with reserved height. Placements are typed (`dashboard | lesson | vocabulary | quizResults | footer`), so
  ads cannot be added elsewhere by accident.
- Never click your own ads or ask users to click them — that violates AdSense policy.

## 5. Privacy, cookies and consent
- The privacy policy at `/privacy` already discloses AdSense cookies, personalised ads and the opt-out link.
  Review it for your situation.
- **EEA, UK and Switzerland**: Google requires a Google-certified consent management platform (CMP).
  The simplest option is Google's own: AdSense → **Privacy & messaging → European regulations** → create and
  publish a GDPR message. It is served automatically by the AdSense script; no code changes are needed.
- **US state privacy laws**: AdSense → Privacy & messaging → **US state regulations** message.
- Ads do not render for users whose browser blocks them; the layout stays intact.
