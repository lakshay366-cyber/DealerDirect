import type { MetadataRoute } from 'next';
import { AREAS } from '@/data/areas';
import { SITE_CONFIG } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(SITE_CONFIG.lastUpdated);

  const areaEntries: MetadataRoute.Sitemap = AREAS.map((area) => ({
    url: `${SITE_CONFIG.siteUrl}/${area.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [
    {
      url: SITE_CONFIG.siteUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...areaEntries,
  ];
}
