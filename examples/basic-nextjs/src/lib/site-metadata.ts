import { unstable_cache } from 'next/cache';
import { createGraphQLClientFactory } from '@sitecore-content-sdk/nextjs/client';
import scConfig from 'sitecore.config';

const SITE_METADATA_PATHS: Record<string, string> = {
  comunicare: '/sitecore/content/WSA/comunicare/Settings/Site metadata',
};

const GA_ID = /^G-[A-Za-z0-9]+$/;
const GTM_ID = /^GTM-[A-Za-z0-9]+$/;

type SiteMetadataQuery = {
  item: {
    googleAnalyticsId?: { value?: string | null } | null;
    googleTagManagerId?: { value?: string | null } | null;
    enableTracking?: { value?: string | null } | null;
  } | null;
};

const SITE_METADATA_QUERY = `
  query SiteMetadata($path: String!, $language: String!) {
    item(path: $path, language: $language) {
      googleAnalyticsId: field(name: "GoogleAnalyticsId") { value }
      googleTagManagerId: field(name: "GoogleTagManagerId") { value }
      enableTracking: field(name: "EnableTracking") { value }
    }
  }
`;

export type SiteTrackingIds = {
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
};

const readSiteMetadata = unstable_cache(
  async (path: string): Promise<SiteMetadataQuery> => {
    const client = createGraphQLClientFactory({ api: scConfig.api })();
    return client.request<SiteMetadataQuery>(SITE_METADATA_QUERY, {
      path,
      language: 'en',
    });
  },
  ['comunicare-site-metadata'],
  { revalidate: 60 }
);

/**
 * Tracking IDs for a site. A Tag Manager ID is returned on its own so the
 * container can load Analytics. Empty, disabled, or unpublished items return null.
 */
export async function getSiteMetadata(siteName: string): Promise<SiteTrackingIds | null> {
  const path = SITE_METADATA_PATHS[siteName];
  if (!path) {
    return null;
  }

  try {
    const data = await readSiteMetadata(path);
    if (data.item?.enableTracking?.value !== '1') {
      return null;
    }

    const googleTagManagerId = data.item.googleTagManagerId?.value?.trim() ?? '';
    const googleAnalyticsId = data.item.googleAnalyticsId?.value?.trim() ?? '';
    const tagManagerId = GTM_ID.test(googleTagManagerId) ? googleTagManagerId : undefined;
    const analyticsId =
      tagManagerId || !GA_ID.test(googleAnalyticsId) ? undefined : googleAnalyticsId;

    if (!tagManagerId && !analyticsId) {
      return null;
    }

    return {
      googleAnalyticsId: analyticsId,
      googleTagManagerId: tagManagerId,
    };
  } catch (error) {
    console.error(`Failed to read site metadata for ${siteName}`, error);
    return null;
  }
}
