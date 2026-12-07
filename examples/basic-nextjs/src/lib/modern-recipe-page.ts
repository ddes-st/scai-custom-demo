import type { Page } from '@sitecore-content-sdk/nextjs';

type SitecoreLayout = {
  context?: { site?: { name?: string }; itemPath?: string };
  route?: { name?: string; itemPath?: string };
};

function sitecoreLayout(page?: Page): SitecoreLayout | undefined {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (page as any)?.layout?.sitecore as SitecoreLayout | undefined;
}

export function isModernRecipeSite(page?: Page): boolean {
  return String(sitecoreLayout(page)?.context?.site?.name || '').toLowerCase() === 'modern-recipe';
}

export function isModernRecipeHome(page?: Page): boolean {
  const layout = sitecoreLayout(page);
  const path = String(layout?.context?.itemPath || layout?.route?.itemPath || '');
  const name = String(layout?.route?.name || '');
  if (/\/about/i.test(path)) return false;
  return /\/home$/i.test(path) || name.toLowerCase() === 'home';
}

/** Homepage hero film hosted on Content Hub (asset 109820). */
export const MR_HERO_VIDEO =
  'https://ddes.sitecoresandbox.cloud/api/public/content/109820-MR-home-banner?v=dc2c1f7a';

export const MR = {
  ink: '#063434',
  deep: '#0c4d4f',
  footer: '#004c4e',
  mint: '#d7ebdc',
  paper: '#ffffff',
  muted: '#3e5e5a',
  heading: '"Berlingske Serif Display", "Iowan Old Style", Palatino, Georgia, serif',
  body: 'Apercu, "Avenir Next", "Segoe UI", sans-serif',
} as const;

export type ModernRecipeLayout =
  | 'video'
  | 'band'
  | 'split'
  | 'mint'
  | 'card'
  | 'media'
  | 'pillars'
  | 'magazine'
  | 'instagram'
  | 'tabs'
  | 'articles'
  | 'start';

export function modernRecipeLayout(dataSource?: string, title?: string): ModernRecipeLayout {
  const name = decodeURIComponent(String(dataSource || '').split('/').pop() || '')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  const heading = String(title || '').toLowerCase();

  if (name.includes('about_hero')) return 'band';
  if (name.includes('herobanner') || name === 'hero') return 'video';
  if (name.includes('good_food') || heading.includes('good food')) return 'split';
  if (name.includes('eat_well') || heading.includes('eat well')) return 'mint';
  if (name.includes('local') || name.includes('chef') || heading.includes('brooke')) return 'card';
  if (name.includes('instagram') || heading.includes('instagram')) return 'instagram';
  if (name.includes('solution') || heading.includes('restaurant')) return 'tabs';
  if (name.includes('get_started') || heading.startsWith('get started')) return 'start';
  if (name.includes('latest') || heading.includes('read our')) return 'articles';
  if (name.includes('stor') || name.includes('pillar') || heading.includes('this is our modern recipe')) return name.includes('stor') ? 'magazine' : 'pillars';
  if (heading.includes('workplace')) return 'band';
  return 'media';
}
