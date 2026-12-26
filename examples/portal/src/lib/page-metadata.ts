import type { Metadata } from "next";
import {
  fieldImageSrc,
  fieldLinkHref,
  fieldText,
  firstText,
  type AuthoredFields,
} from "./page-fields";

export type SiteMetadataDefaults = {
  defaultTitleSuffix?: string;
  organizationName?: string;
  defaultOgImage?: string;
  defaultRobots?: string;
};

export type PageMetadataInput = {
  fields?: AuthoredFields;
  site?: SiteMetadataDefaults | null;
  canonicalFallback?: string;
  baseUrl?: string;
  locales?: string[];
  defaultLocale?: string;
  pathSegment?: string;
};

function withTitleSuffix(title: string, suffix?: string): string {
  const trimmedSuffix = suffix?.trim() ?? "";
  if (!trimmedSuffix) return title;
  if (title.endsWith(trimmedSuffix) || title.includes(trimmedSuffix)) return title;
  return `${title}${trimmedSuffix.startsWith(" ") ? "" : " "}${trimmedSuffix}`;
}

function absoluteUrl(href: string, baseUrl?: string): string {
  if (!href) return "";
  if (/^https?:\/\//i.test(href)) return href;
  if (!baseUrl) return href;
  const path = href.startsWith("/") ? href : `/${href}`;
  return `${baseUrl.replace(/\/$/, "")}${path}`;
}

export function parseRobots(value?: string): NonNullable<Metadata["robots"]> {
  const robots = (value || "index,follow").toLowerCase();
  const index = !robots.includes("noindex");
  const follow = !robots.includes("nofollow");
  return {
    index,
    follow,
    googleBot: { index, follow },
  };
}

export function buildPageMetadata({
  fields,
  site,
  canonicalFallback,
  baseUrl,
  locales,
  defaultLocale,
  pathSegment = "",
}: PageMetadataInput): Metadata {
  const title = withTitleSuffix(
    firstText(
      fieldText(fields?.baseMetadataTitle),
      fieldText(fields?.Title),
      fieldText(fields?.metadataTitle),
      fieldText(fields?.pageTitle),
      "Page"
    ),
    site?.defaultTitleSuffix
  );
  const description = firstText(
    fieldText(fields?.baseMetadataDescription),
    fieldText(fields?.metadataDescription),
    fieldText(fields?.pageSummary),
    fieldText(fields?.ogDescription),
    fieldText(fields?.GeoSummary)
  );
  const keywords = firstText(fieldText(fields?.baseMetadataKeywords), fieldText(fields?.metadataKeywords))
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const author = firstText(fieldText(fields?.baseMetadataAuthor), fieldText(fields?.metadataAuthor), site?.organizationName);
  const canonical = firstText(
    absoluteUrl(fieldLinkHref(fields?.CanonicalUrl), baseUrl),
    canonicalFallback
  );
  const ogTitle = firstText(fieldText(fields?.baseOgTitle), fieldText(fields?.ogTitle), title);
  const ogDescription = firstText(
    fieldText(fields?.baseOgDescription),
    fieldText(fields?.ogDescription),
    description
  );
  const ogImage = firstText(
    fieldImageSrc(fields?.baseOgImage),
    fieldImageSrc(fields?.ogImage),
    fieldImageSrc(fields?.thumbnailImage),
    site?.defaultOgImage
  );
  const twitterTitle = firstText(fieldText(fields?.TwitterTitle), ogTitle);
  const twitterDescription = firstText(fieldText(fields?.TwitterDescription), ogDescription);
  const twitterImage = firstText(fieldImageSrc(fields?.TwitterImage), ogImage);
  const twitterCard = firstText(fieldText(fields?.TwitterCard), twitterImage ? "summary_large_image" : "summary");
  const robots = parseRobots(firstText(fieldText(fields?.Robots), site?.defaultRobots, "index,follow"));

  const metadata: Metadata = {
    title,
    ...(description ? { description } : {}),
    ...(keywords.length ? { keywords } : {}),
    ...(author ? { authors: [{ name: author }] } : {}),
    robots,
    openGraph: {
      title: ogTitle,
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(canonical ? { url: canonical } : {}),
      ...(fieldText(fields?.baseOgType) ? { type: fieldText(fields?.baseOgType) as "website" } : { type: "website" }),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    twitter: {
      card: twitterCard === "summary" ? "summary" : "summary_large_image",
      title: twitterTitle,
      ...(twitterDescription ? { description: twitterDescription } : {}),
      ...(twitterImage ? { images: [twitterImage] } : {}),
    },
  };

  if (canonical || (baseUrl && locales?.length)) {
    metadata.alternates = {
      ...(canonical ? { canonical } : {}),
      ...(baseUrl && locales?.length
        ? {
            languages: Object.fromEntries([
              ...locales.map((locale) => [
                locale,
                `${baseUrl}${locale === defaultLocale ? "" : `/${locale}`}${pathSegment}`,
              ]),
              ["x-default", `${baseUrl}${pathSegment}`],
            ]),
          }
        : {}),
    };
  }

  return metadata;
}

/** Maps live page fields onto the canonical names, keeping retired aliases as fallbacks. */
export function toCanonicalMetadataFields(fields: AuthoredFields) {
  const text = (name: string) => fieldText(fields?.[name]);
  const title = firstText(text("Title"), text("metadataTitle"), text("pageTitle"), text("ogTitle"));
  return {
    ...fields,
    Title: title ? { value: title } : fields?.Title,
    baseMetadataTitle: { value: firstText(text("baseMetadataTitle"), text("Title"), text("metadataTitle"), title) },
    baseMetadataDescription: {
      value: firstText(text("baseMetadataDescription"), text("metadataDescription"), text("pageSummary"), text("ogDescription")),
    },
    baseMetadataKeywords: { value: firstText(text("baseMetadataKeywords"), text("metadataKeywords")) },
    baseMetadataAuthor: { value: firstText(text("baseMetadataAuthor"), text("metadataAuthor")) },
    baseOgTitle: { value: firstText(text("baseOgTitle"), text("ogTitle"), title) },
    baseOgDescription: {
      value: firstText(text("baseOgDescription"), text("ogDescription"), text("metadataDescription"), text("pageSummary")),
    },
    baseOgImage: fields?.baseOgImage ?? fields?.ogImage ?? fields?.thumbnailImage,
  };
}
