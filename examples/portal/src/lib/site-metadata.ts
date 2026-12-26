import "server-only";
import { unstable_cache } from "next/cache";
import scConfig from "sitecore.config";
import { xmcQuery } from "./portal/xmc-graphql";
import { siteRootPath } from "./portal/settings";

const GA_ID = /^G-[A-Za-z0-9]+$/;
const GTM_ID = /^GTM-[A-Za-z0-9]+$/;

type FieldValue = { value?: string | null } | null;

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

function readText(field?: FieldValue): string {
  return field?.value?.trim() ?? "";
}

const readSiteMetadata = (siteName: string, language: string) =>
  unstable_cache(
    async (): Promise<SiteMetadata | null> => {
      const rootPath = await siteRootPath(siteName, language);
      if (!rootPath) return null;

      const data = await xmcQuery<SiteMetadataQuery>(SITE_METADATA_QUERY, {
        path: `${rootPath}/Settings/Site metadata`,
        language,
      });
      if (!data.item) return null;

      const googleTagManagerId = readText(data.item.googleTagManagerId);
      const googleAnalyticsId = readText(data.item.googleAnalyticsId);
      const tagManagerId = GTM_ID.test(googleTagManagerId) ? googleTagManagerId : undefined;
      const analyticsId = tagManagerId || !GA_ID.test(googleAnalyticsId) ? undefined : googleAnalyticsId;

      return {
        enableTracking: readText(data.item.enableTracking) === "1",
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
    ["portal-site-metadata", siteName, language],
    { revalidate: 60 }
  )();

export async function getSiteMetadata(
  siteName: string,
  language = scConfig.defaultLanguage
): Promise<SiteMetadata | null> {
  if (!siteName) return null;
  try {
    return await readSiteMetadata(siteName, language || scConfig.defaultLanguage);
  } catch (error) {
    console.error(`Failed to read site metadata for ${siteName}`, error);
    return null;
  }
}

export async function getSiteTracking(
  siteName: string,
  language = scConfig.defaultLanguage
): Promise<SiteTrackingIds | null> {
  const metadata = await getSiteMetadata(siteName, language);
  if (!metadata?.enableTracking) return null;
  if (!metadata.googleTagManagerId && !metadata.googleAnalyticsId) return null;
  return {
    googleAnalyticsId: metadata.googleAnalyticsId,
    googleTagManagerId: metadata.googleTagManagerId,
  };
}
