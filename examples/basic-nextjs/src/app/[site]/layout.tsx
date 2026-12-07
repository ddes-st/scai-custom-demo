import { draftMode } from 'next/headers';
import Bootstrap from 'src/Bootstrap';
import { SiteAnalytics } from 'src/components/analytics/SiteAnalytics';
import { getSiteMetadata } from 'src/lib/site-metadata';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ site: string }>;
}) {
  const { site } = await params;
  const { isEnabled } = await draftMode();
  const tracking = isEnabled ? null : await getSiteMetadata(site);

  return (
    <>
      {tracking ? (
        <SiteAnalytics
          googleAnalyticsId={tracking.googleAnalyticsId}
          googleTagManagerId={tracking.googleTagManagerId}
        />
      ) : null}
      <Bootstrap siteName={site} isPreviewMode={isEnabled} />
      {children}
    </>
  );
}
