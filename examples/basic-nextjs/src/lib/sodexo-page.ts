import type { Page } from '@sitecore-content-sdk/nextjs';
import { isSearchResultsPageRoute, isSearchResultsPath } from '@/lib/page-architecture';

type SitecoreLayout = {
  context?: { itemPath?: string; site?: { name?: string } };
  route?: { itemPath?: string; name?: string; templateId?: string; templateName?: string };
};

function getSitecoreLayout(page?: Page): SitecoreLayout | undefined {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (page as any)?.layout?.sitecore as SitecoreLayout | undefined;
}

export function isSodexoSite(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  return siteName === 'global';
}

export function isSodexoAboutPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '');
  const routeName = String(sitecore?.route?.name || '');
  return /\/Home\/About(\/|$)/i.test(itemPath) || /\/About(\/|$)/i.test(itemPath) || /^About$/i.test(routeName);
}

export function isSodexoArticlesPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '');
  const routeName = String(sitecore?.route?.name || '');
  return /\/Home\/Articles$/i.test(itemPath) || /\/Articles$/i.test(itemPath) || /^Articles$/i.test(routeName);
}

export function isSodexoHelpPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '');
  const routeName = String(sitecore?.route?.name || '');
  return /\/Home\/Search$/i.test(itemPath) || /\/Search$/i.test(itemPath) || /^Search$/i.test(routeName);
}

export function isSodexoBrandsPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '').replace(/\/+$/, '');
  const routeName = String(sitecore?.route?.name || '');
  if (/\/Home\/Brands\/.+/i.test(itemPath) || /\/Brands\/.+/i.test(itemPath)) return false;
  return /\/Home\/Brands$/i.test(itemPath) || /\/Brands$/i.test(itemPath) || /^Brands$/i.test(routeName);
}

export function isSodexoBrandDetailPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '').replace(/\/+$/, '');
  return /\/Home\/Brands\/.+/i.test(itemPath) || /\/Brands\/.+/i.test(itemPath);
}

export function isSodexoSearchResultsPage(page?: Page): boolean {
  const sitecore = getSitecoreLayout(page);
  const siteName = String(sitecore?.context?.site?.name || '').toLowerCase();
  if (siteName && siteName !== 'global') return false;

  const itemPath = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '');
  const routeName = String(sitecore?.route?.name || '');
  return isSearchResultsPageRoute(sitecore?.route) || isSearchResultsPath(itemPath, routeName);
}
