import { buildLocaleHref, buildLocalePath, isFrenchLocale } from '@/lib/sodexo-locale';

describe('sodexo-locale', () => {
  it('treats fr and fr-FR as French', () => {
    expect(isFrenchLocale('fr-FR')).toBe(true);
    expect(isFrenchLocale('fr')).toBe(true);
    expect(isFrenchLocale('en')).toBe(false);
  });

  it('replaces an existing locale segment', () => {
    expect(buildLocalePath('/global/en/About', 'fr-FR')).toBe('/global/fr-FR/About');
    expect(buildLocalePath('/global/fr-FR/Search', 'en', '?q=food')).toBe('/global/en/Search?q=food');
  });

  it('inserts a locale after the site segment when missing', () => {
    expect(buildLocalePath('/global/About', 'fr-FR')).toBe('/global/fr-FR/About');
  });

  it('keeps preview query params and sets sc_lang', () => {
    expect(
      buildLocaleHref('https://preview.example/global/en/About?sc_itemid=abc&sc_lang=en&sc_mode=preview', 'fr-FR')
    ).toBe('/global/fr-FR/About?sc_itemid=abc&sc_lang=fr-FR&sc_mode=preview&sc_site=global');
  });

  it('does not rewrite the editing render path', () => {
    expect(
      buildLocaleHref('https://preview.example/api/editing/render?sc_itemid=abc&sc_lang=en', 'fr-FR')
    ).toBe('/api/editing/render?sc_itemid=abc&sc_lang=fr-FR&sc_site=global');
  });

  it('drops version and previewTime when switching preview language', () => {
    expect(
      buildLocaleHref(
        'https://preview.example/api/editing/render?sc_itemid=abc&sc_lang=en&sc_version=1&sc_previewTime=2026-09-30T00%3A00%3A00Z&mode=preview',
        'fr-FR'
      )
    ).toBe('/api/editing/render?sc_itemid=abc&sc_lang=fr-FR&mode=preview&sc_site=global');
  });
});
