import { unstable_cache } from 'next/cache';
import { createGraphQLClientFactory } from '@sitecore-content-sdk/nextjs/client';
import scConfig from 'sitecore.config';

const KNOWN_SITE_ROOTS: Record<string, string> = {
  shared: '/sitecore/content/sodexo-group/shared',
  global: '/sitecore/content/sodexo-group/global',
  'modern-recipe': '/sitecore/content/sodexo-group/modern-recipe',
  comunicare: '/sitecore/content/WSA/comunicare',
  'brand-hub': '/sitecore/content/sodexo-marketing/brand-hub',
};

const GA_ID = /^G-[A-Za-z0-9]+$/;
const GTM_ID = /^GTM-[A-Za-z0-9]+$/;

type FieldValue = { value?: string | null } | null;

type SiteRootQuery = {
  layout?: { item?: { path?: string | null; parent?: { path?: string | null } | null } | null } | null;
};

type SiteMetadataQuery = {
  item: {
    googleAnalyticsId?: FieldValue;
    googleTagManagerId?: FieldValue;
    enableTracking?: FieldValue;
    defaultTitleSuffix?: FieldValue;
    organizationName?: FieldValue;
    defaultOgImage?: { jsonValue?: { value?: { src?: string | null } | null } | null } | null;
    defaultRobots?: FieldValue;
    llmsIntro?: FieldValue;
    market?: FieldValue;
    defaultLanguage?: FieldValue;
    hreflangCluster?: FieldValue;
    themeToken?: FieldValue;
  } | null;
};

const SITE_ROOT_QUERY = `
  query SiteRoot($site: String!, $language: String!) {
    layout(site: $site, routePath: "/", language: $language) {
      item { path parent { path } }
    }
  }
`;

const SITE_METADATA_QUERY = `
  query SiteMetadata($path: String!, $language: String!) {
    item(path: $path, language: $language) {
      googleAnalyticsId: field(name: "GoogleAnalyticsId") { value }
      googleTagManagerId: field(name: "GoogleTagManagerId") { value }
      enableTracking: field(name: "EnableTracking") { value }
      defaultTitleSuffix: field(name: "DefaultTitleSuffix") { value }
      organizationName: field(name: "OrganizationName") { value }
      defaultOgImage: field(name: "DefaultOgImage") { jsonValue }
      defaultRobots: field(name: "DefaultRobots") { value }
      llmsIntro: field(name: "LlmsIntro") { value }
      market: field(name: "Market") { value }
      defaultLanguage: field(name: "DefaultLanguage") { value }
      hreflangCluster: field(name: "HreflangCluster") { value }
      themeToken: field(name: "ThemeToken") { value }
    }
  }
`;

export type SiteMetadata = {
  enableTracking: boolean;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  defaultTitleSuffix?: string;
  organizationName?: string;
  defaultOgImage?: string;
  defaultRobots?: string;
  llmsIntro?: string;
  market?: string;
  defaultLanguage?: string;
  hreflangCluster?: string;
  themeToken?: string;
};

export type SiteTrackingIds = {
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
};

function graphqlClient() {
  return createGraphQLClientFactory({ api: scConfig.api })();
}

async function resolveSiteMetadataPath(siteName: string): Promise<string | null> {
  try {
    const data = await graphqlClient().request<SiteRootQuery>(SITE_ROOT_QUERY, {
      site: siteName,
      language: scConfig.defaultLanguage || 'en',
    });
    const item = data.layout?.item;
    const root = item?.parent?.path || (item?.path ? item.path.replace(/\/[^/]+$/, '') : '');
    if (root) return `${root}/Settings/Site metadata`;
  } catch (error) {
    console.error(`Failed to resolve site root for ${siteName}`, error);
  }

  const knownRoot = KNOWN_SITE_ROOTS[siteName];
  return knownRoot ? `${knownRoot}/Settings/Site metadata` : null;
}

function readText(field?: FieldValue): string {
  return field?.value?.trim() ?? '';
}

const readSiteMetadata = unstable_cache(
  async (siteName: string): Promise<SiteMetadata | null> => {
    const path = await resolveSiteMetadataPath(siteName);
    if (!path) return null;

    const data = await graphqlClient().request<SiteMetadataQuery>(SITE_METADATA_QUERY, {
      path,
      language: scConfig.defaultLanguage || 'en',
    });
    if (!data.item) return null;

    const googleTagManagerId = readText(data.item.googleTagManagerId);
    const googleAnalyticsId = readText(data.item.googleAnalyticsId);
    const tagManagerId = GTM_ID.test(googleTagManagerId) ? googleTagManagerId : undefined;
    const analyticsId = tagManagerId || !GA_ID.test(googleAnalyticsId) ? undefined : googleAnalyticsId;

    return {
      enableTracking: readText(data.item.enableTracking) === '1',
      googleAnalyticsId: analyticsId,
      googleTagManagerId: tagManagerId,
      defaultTitleSuffix: readText(data.item.defaultTitleSuffix) || undefined,
      organizationName: readText(data.item.organizationName) || undefined,
      defaultOgImage: data.item.defaultOgImage?.jsonValue?.value?.src?.trim() || undefined,
      defaultRobots: readText(data.item.defaultRobots) || undefined,
      llmsIntro: readText(data.item.llmsIntro) || undefined,
      market: readText(data.item.market) || undefined,
      defaultLanguage: readText(data.item.defaultLanguage) || undefined,
      hreflangCluster: readText(data.item.hreflangCluster) || undefined,
      themeToken: readText(data.item.themeToken) || undefined,
    };
  },
  ['site-metadata'],
  { revalidate: 60 }
);

/**
 * Site Metadata for any site. Resolves `/Settings/Site metadata` from the live
 * site root, then falls back to the catalog content paths.
 */
export async function getSiteMetadata(siteName: string): Promise<SiteMetadata | null> {
  if (!siteName) return null;
  try {
    return await readSiteMetadata(siteName);
  } catch (error) {
    console.error(`Failed to read site metadata for ${siteName}`, error);
    return null;
  }
}

/**
 * Tracking IDs when EnableTracking is on. A Tag Manager ID is returned on its
 * own so the container can load Analytics.
 */
export async function getSiteTracking(siteName: string): Promise<SiteTrackingIds | null> {
  const metadata = await getSiteMetadata(siteName);
  if (!metadata?.enableTracking) return null;
  if (!metadata.googleTagManagerId && !metadata.googleAnalyticsId) return null;
  return {
    googleAnalyticsId: metadata.googleAnalyticsId,
    googleTagManagerId: metadata.googleTagManagerId,
  };
}
