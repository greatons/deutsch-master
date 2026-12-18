import type { Metadata } from 'next';
import { SITE } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms of Service', alternates: { canonical: '/terms' } };

export default function TermsPage() {
  return (
    <article className="space-y-5 text-[15px] leading-relaxed [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc">
      <h1 className="h1">Terms of Service</h1>
      <p className="muted">Last updated: {new Date().getFullYear()}. <em>Operators: review this template with a legal professional before launch.</em></p>

      <h2>1. Acceptance</h2>
      <p>By using {SITE.name} you agree to these terms. If you do not agree, please do not use the service.</p>

      <h2>2. The service</h2>
      <p>{SITE.name} provides German lessons, vocabulary, quizzes and progress tracking. It is an online service and requires an internet connection. We may change, add or remove features at any time.</p>

      <h2>3. Accounts</h2>
      <ul>
        <li>You sign in with a Google account and are responsible for activity under your account.</li>
        <li>Do not attempt to access other users&apos; data, manipulate XP or leaderboards, or interfere with the service.</li>
        <li>We may suspend accounts that break these terms.</li>
      </ul>

      <h2>4. Content</h2>
      <p>Lessons, vocabulary and other content are provided for personal, non-commercial learning. We work hard to keep content accurate but cannot guarantee it is free of errors; please report mistakes via the contact page.</p>

      <h2>5. Leaderboard</h2>
      <p>Leaderboard participation is optional. Nicknames must not be offensive, impersonate others or contain personal information. We may remove nicknames that break this rule.</p>

      <h2>6. Advertising</h2>
      <p>The service is free and supported by advertising. Do not click ads you are not interested in, and do not encourage others to click ads.</p>

      <h2>7. Disclaimer and liability</h2>
      <p>The service is provided “as is” without warranties of any kind. To the extent permitted by law, we are not liable for indirect or consequential damages, or for loss of learning data.</p>

      <h2>8. Ending your use</h2>
      <p>You can stop using the service at any time, reset your progress in Settings, or ask us to delete your account.</p>

      <h2>9. Contact</h2>
      <p>Questions? Email <a className="underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> or use the contact form.</p>
    </article>
  );
}
