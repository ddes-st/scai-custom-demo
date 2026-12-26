import { fieldChecked, fieldLinkHref, fieldText, type AuthoredFields } from '@/lib/page-fields';
import { isRedirectPageRoute, type RouteIdentity } from '@/lib/page-architecture';

export type RedirectResolution = {
  href: string;
  permanent: boolean;
  status: 301 | 302 | 307 | 308;
};

function parseRedirectStatus(value: string): 301 | 302 | 307 | 308 {
  if (value === '302' || value === '307' || value === '308') return Number(value) as 302 | 307 | 308;
  return 301;
}

function appendQuery(href: string, searchParams?: Record<string, string | string[] | undefined>): string {
  if (!searchParams) return href;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value == null) continue;
    if (Array.isArray(value)) {
      value.forEach((entry) => query.append(key, entry));
    } else {
      query.set(key, value);
    }
  }
  const serialized = query.toString();
  if (!serialized) return href;
  return href.includes('?') ? `${href}&${serialized}` : `${href}?${serialized}`;
}

export function resolveRedirectPage(
  route: (RouteIdentity & { fields?: AuthoredFields }) | undefined,
  options?: {
    isEditing?: boolean;
    searchParams?: Record<string, string | string[] | undefined>;
  }
): RedirectResolution | null {
  if (!route || options?.isEditing) return null;
  if (!isRedirectPageRoute(route)) return null;

  const fields = route.fields;
  if (fields?.RedirectActive !== undefined && !fieldChecked(fields.RedirectActive)) {
    return null;
  }

  const target = fieldLinkHref(fields?.RedirectTarget);
  if (!target) return null;

  const status = parseRedirectStatus(fieldText(fields?.RedirectType) || '301');
  const href = fieldChecked(fields?.PreserveQueryString) ? appendQuery(target, options?.searchParams) : target;

  return {
    href,
    status,
    permanent: status === 301 || status === 308,
  };
}
