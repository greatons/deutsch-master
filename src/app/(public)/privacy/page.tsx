import type { Metadata } from 'next';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy' } };

export default function PrivacyPage() {
  return (
    <article className="space-y-5 text-[15px] leading-relaxed [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc">
      <h1 className="h1">Privacy Policy</h1>
      <p className="muted">Last updated: {new Date().getFullYear()}. This policy explains what {SITE.name} collects, why, and the choices you have. <em>Operators: review this template with a legal professional for your jurisdiction before launch.</em></p>

      <h2>1. Who we are</h2>
      <p>{SITE.name} ({SITE.url}) is an online German learning service, available as a website and an Android app. Contact: <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>

      <h2>2. No accounts</h2>
      <p>There is no sign-up and no login. We do not collect your name, email address or password to use the app.</p>

      <h2>3. Your learning progress stays on your device</h2>
      <ul>
        <li>XP, level, streaks, quiz history, mistakes, vocabulary mastery, lesson progress, achievements, and the optional name, timezone and daily goal you enter are stored <b>only on your device</b>: in your browser&apos;s local storage on the website, or in the app&apos;s private storage on Android.</li>
        <li>This data is <b>not sent to us</b> and we cannot see, recover or transfer it.</li>
        <li>It is deleted when you uninstall the Android app, clear your browser&apos;s site data, or use Settings → Reset progress. The Android app does not include this data in Android backups.</li>
      </ul>

      <h2>4. What we do collect</h2>
      <ul>
        <li><b>Contact messages:</b> the name, email and message you choose to send through the contact form, used only to reply to you.</li>
        <li><b>Technical data:</b> our hosting and database providers keep standard server logs (IP address, browser type, time of request) for security and reliability when your device loads lessons and vocabulary.</li>
      </ul>

      <h2>5. Advertising (Google AdSense, website only)</h2>
      <p>The website may show banner ads from Google AdSense. Google and its partners may use cookies to serve ads based on your prior visits to this and other websites. You can opt out of personalised advertising at <a className="underline" href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>. Learn how Google uses data at <a className="underline" href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">policies.google.com/technologies/partner-sites</a>. Visitors in the EEA, UK and Switzerland are asked for consent through a Google-certified consent management platform before personalised ads are shown. The Android app does not show AdSense ads.</p>

      <h2>6. Service providers</h2>
      <ul>
        <li>Supabase (stores the lesson content and contact messages)</li>
        <li>Vercel (website hosting)</li>
        <li>Google (advertising on the website, if enabled)</li>
      </ul>

      <h2>7. Security</h2>
      <p>All connections are encrypted (HTTPS). The lesson database is read-only for the public; contact messages can only be read by us.</p>

      <h2>8. Your rights</h2>
      <p>Your learning progress is under your control on your device. For contact messages you sent us, you may ask us to access or delete them — email us. You may also complain to your local data protection authority.</p>

      <h2>9. Children</h2>
      <p>The service is not directed at children under 13 (or under 16 in the EEA) without parental guidance. We do not knowingly collect personal data from children.</p>

      <h2>10. Changes</h2>
      <p>We may update this policy. Material changes will be announced in the app.</p>
    </article>
  );
}
