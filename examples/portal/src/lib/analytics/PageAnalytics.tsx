import { draftMode } from "next/headers";
import { SiteAnalytics } from "lib/analytics/SiteAnalytics";
import { fieldChecked, type AuthoredFields } from "lib/page-fields";
import { getSiteTracking } from "lib/site-metadata";

type PageAnalyticsProps = {
  site: string;
  locale?: string;
  fields?: AuthoredFields;
};

export async function PageAnalytics({ site, locale, fields }: PageAnalyticsProps) {
  const { isEnabled } = await draftMode();
  if (isEnabled || fieldChecked(fields?.DisableTracking)) {
    return null;
  }

  const tracking = await getSiteTracking(site, locale);
  if (!tracking) return null;

  return (
    <SiteAnalytics
      googleAnalyticsId={tracking.googleAnalyticsId}
      googleTagManagerId={tracking.googleTagManagerId}
    />
  );
}
