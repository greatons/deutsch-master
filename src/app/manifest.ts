import type { MetadataRoute } from 'next';

/** Web app manifest — used by Chrome and by the Android Trusted Web Activity build. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Deutsch Master — German Learning',
    short_name: 'Deutsch Master',
    description: 'Master der, die, das and German grammar with lessons, smart quizzes and spaced repetition.',
    start_url: '/dashboard?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fafbf9',
    theme_color: '#039855',
    categories: ['education'],
    lang: 'en',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
