export const SITE = {
  name: 'Deutsch Master',
  tagline: 'German Made Simple. Grammar Made Natural.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'hello@example.com',
  description: 'Master der, die, das and German grammar through interactive lessons, smart quizzes, spaced repetition and personalised learning. A1–A2.',
};

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export type AdPlacement = 'dashboard' | 'lesson' | 'vocabulary' | 'quizResults' | 'footer';

/** AdSense configuration. Ads render only when the client ID and the slot ID are both set. */
export const ADS = {
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '',
  slots: {
    dashboard: process.env.NEXT_PUBLIC_ADSENSE_SLOT_DASHBOARD ?? '',
    lesson: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LESSON ?? '',
    vocabulary: process.env.NEXT_PUBLIC_ADSENSE_SLOT_VOCABULARY ?? '',
    quizResults: process.env.NEXT_PUBLIC_ADSENSE_SLOT_QUIZ_RESULTS ?? '',
    footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER ?? '',
  } satisfies Record<AdPlacement, string>,
};

/** Routes that require a signed-in user. Guests can preview lessons, grammar, vocabulary and a few quizzes. */
export const PROTECTED_PREFIXES = ['/dashboard', '/daily', '/mistakes', '/progress', '/achievements', '/leaderboard', '/profile', '/settings'];

export const GUEST_QUIZ_LIMIT = 3;
