export const SITE_PAGE_TEMPLATE_ID = 'cebd0936-6b37-42b5-b169-369bb1c3c06a';
export const SEARCH_RESULTS_PAGE_TEMPLATE_ID = '8935065d-1f88-46f5-901c-49b09ea83e71';
export const ERROR_404_PAGE_TEMPLATE_ID = '5bdab441-7077-4405-b196-670c596cb27d';
export const ERROR_500_PAGE_TEMPLATE_ID = 'e68bb6d5-54f5-4904-9948-6aa1f25907cc';
export const REDIRECT_PAGE_TEMPLATE_ID = 'cf1f4f69-e45f-4c88-bb47-ea8d46656ed4';

export type RouteIdentity = {
  templateId?: string;
  templateName?: string;
  name?: string;
  itemPath?: string;
};

export function normalizeTemplateId(value?: string): string {
  return String(value || '')
    .replace(/[{}-]/g, '')
    .toLowerCase();
}

export function routeMatchesTemplate(
  route: RouteIdentity | undefined,
  templateId: string,
  templateName: string
): boolean {
  if (!route) return false;
  if (normalizeTemplateId(route.templateId) === normalizeTemplateId(templateId)) return true;
  return String(route.templateName || '').toLowerCase() === templateName.toLowerCase();
}

export function isSearchResultsPageRoute(route?: RouteIdentity): boolean {
  return routeMatchesTemplate(route, SEARCH_RESULTS_PAGE_TEMPLATE_ID, 'Search Results Page');
}

export function isRedirectPageRoute(route?: RouteIdentity): boolean {
  return routeMatchesTemplate(route, REDIRECT_PAGE_TEMPLATE_ID, 'Redirect Page');
}

export function isError404PageRoute(route?: RouteIdentity): boolean {
  return routeMatchesTemplate(route, ERROR_404_PAGE_TEMPLATE_ID, 'Error 404 Page');
}

export function isError500PageRoute(route?: RouteIdentity): boolean {
  return routeMatchesTemplate(route, ERROR_500_PAGE_TEMPLATE_ID, 'Error 500 Page');
}

export function isSearchResultsPath(itemPath?: string, routeName?: string): boolean {
  const path = String(itemPath || '');
  const name = String(routeName || '');
  return /\/Home\/SearchResults$/i.test(path) || /\/SearchResults$/i.test(path) || /^SearchResults$/i.test(name);
}
