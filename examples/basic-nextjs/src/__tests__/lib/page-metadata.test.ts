import { buildPageMetadata } from '@/lib/page-metadata';

describe('buildPageMetadata', () => {
  it('falls back to Title when canonical SEO fields are empty', () => {
    const metadata = buildPageMetadata({
      fields: {
        Title: { value: 'About Sodexo' },
      },
    });

    expect(metadata.title).toBe('About Sodexo');
    expect(metadata.openGraph?.title).toBe('About Sodexo');
  });

  it('prefers canonical metadata fields over retired aliases', () => {
    const metadata = buildPageMetadata({
      fields: {
        Title: { value: 'Title field' },
        metadataTitle: { value: 'Retired title' },
        baseMetadataTitle: { value: 'Canonical title' },
        baseMetadataDescription: { value: 'Canonical description' },
        metadataDescription: { value: 'Retired description' },
        baseOgTitle: { value: 'Canonical OG' },
        ogTitle: { value: 'Retired OG' },
        baseMetadataKeywords: { value: 'food, services' },
        Robots: { value: 'noindex,follow' },
      },
    });

    expect(metadata.title).toBe('Canonical title');
    expect(metadata.description).toBe('Canonical description');
    expect(metadata.keywords).toEqual(['food', 'services']);
    expect(metadata.openGraph?.title).toBe('Canonical OG');
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
  });

  it('uses site defaults for suffix, robots, and Open Graph image', () => {
    const metadata = buildPageMetadata({
      fields: {
        Title: { value: 'Home' },
      },
      site: {
        defaultTitleSuffix: '| Sodexo',
        defaultRobots: 'index,follow',
        defaultOgImage: 'https://cdn.example/og.png',
      },
      canonicalFallback: 'https://www.example.com/',
      baseUrl: 'https://www.example.com',
      locales: ['en', 'fr-FR'],
      defaultLocale: 'en',
      pathSegment: '',
    });

    expect(metadata.title).toBe('Home | Sodexo');
    expect(metadata.openGraph?.images).toEqual(['https://cdn.example/og.png']);
    expect(metadata.alternates?.canonical).toBe('https://www.example.com/');
    expect(metadata.alternates?.languages).toMatchObject({
      en: 'https://www.example.com',
      'fr-FR': 'https://www.example.com/fr-FR',
      'x-default': 'https://www.example.com',
    });
  });
});
