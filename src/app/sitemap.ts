import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/config';
import { buildUnits } from '@/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ['', '/learn', '/grammar', '/gender', '/vocabulary', '/quiz', '/contact', '/privacy', '/terms'];
  const lessons = buildUnits().flatMap((u) => u.lessons.filter((l) => l.position === 1).map((l) => `/lessons/${l.id}`));
  return [...pages, ...lessons].map((p) => ({
    url: `${SITE.url}${p}`, lastModified: now,
    changeFrequency: p === '' ? 'weekly' : 'monthly', priority: p === '' ? 1 : p.startsWith('/lessons') ? 0.6 : 0.8,
  }));
}
