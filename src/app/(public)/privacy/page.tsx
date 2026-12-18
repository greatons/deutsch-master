import type { Metadata } from 'next';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy' } };

export default function PrivacyPage() {
  return (
    <article className="space-y-5 text-[15px] leading-relaxed [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc">
      <h1 className="h1">Privacy Policy</h1>
      <p className="muted">Last updated: {new Date().getFullYear()}. This policy explains what {SITE.name} collects, why, and the choices you have. <em>Operators: review this template with a legal professional for your jurisdiction before launch.</em></p>

      <h2>1. Who we are</h2>
      <p>{SITE.name} ({SITE.url}) is an online German learning service. Contact: <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>

      <h2>2. Data we collect</h2>
      <ul>
        <li><b>Account data from Google sign-in:</b> your name, email address and profile picture, provided by Google when you choose “Sign in with Google”. We never see your Google password.</li>
        <li><b>Learning data:</b> quiz answers, scores, XP, streaks, vocabulary and grammar mastery, mistakes, lesson progress, achievements and the timezone and daily goal you set.</li>
        <li><b>Contact messages:</b> the name, email and message you send through the contact form.</li>
        <li><b>Technical data:</b> standard server logs (IP address, browser type, time of request) kept by our hosting providers for security and reliability.</li>
      </ul>

      <h2>3. How we use it</h2>
      <ul>
        <li>To provide the service: save and sync your progress, personalise reviews and calculate statistics (contract / legitimate interest).</li>
        <li>To show an optional leaderboard — only if you opt in, and only your chosen nickname, level and XP.</li>
        <li>To respond to messages and keep the service secure.</li>
        <li>To show advertising that funds the free service (see section 5).</li>
      </ul>

      <h2>4. Cookies and local storage</h2>
      <ul>
        <li><b>Essential:</b> authentication cookies set by our backend provider (Supabase) to keep you signed in.</li>
        <li><b>Preferences:</b> your theme choice and the guest-quiz counter are stored in your browser&apos;s local storage. Learning content is not stored on your device; the app requires an internet connection.</li>
        <li><b>Advertising:</b> if ads are enabled, Google AdSense may use cookies or similar identifiers to serve and measure ads.</li>
      </ul>

      <h2>5. Advertising (Google AdSense)</h2>
      <p>We use Google AdSense to display banner ads. Google and its partners may use cookies to serve ads based on your prior visits to this and other websites. You can opt out of personalised advertising at <a className="underline" href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>. Learn how Google uses data at <a className="underline" href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">policies.google.com/technologies/partner-sites</a>. Visitors in the EEA, UK and Switzerland are asked for consent through a Google-certified consent management platform before personalised ads are shown.</p>

      <h2>6. Service providers</h2>
      <ul>
        <li>Supabase (database and authentication)</li>
        <li>Vercel (website hosting)</li>
        <li>Google (sign-in, and advertising if enabled)</li>
      </ul>
      <p>These providers process data on our behalf and may store it outside your country under appropriate safeguards.</p>

      <h2>7. Security</h2>
      <p>Data is encrypted in transit. Database row-level security ensures each user can only access their own learning records.</p>

      <h2>8. Retention and deletion</h2>
      <p>We keep your data while your account exists. You can erase all learning data at any time in Settings → Reset progress. To delete your account entirely, contact us and we will delete it within 30 days.</p>

      <h2>9. Your rights</h2>
      <p>Depending on where you live (for example under the GDPR or CCPA), you may have the right to access, correct, export or delete your data, and to object to or restrict processing. Contact us to exercise these rights. You may also complain to your local data protection authority.</p>

      <h2>10. Children</h2>
      <p>The service is not directed at children under 13 (or under 16 in the EEA). If you believe a child has given us personal data, contact us and we will delete it.</p>

      <h2>11. Changes</h2>
      <p>We may update this policy. Material changes will be announced in the app.</p>
    </article>
  );
}
