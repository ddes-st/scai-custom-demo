import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is embedded in the SitecoreAI Page builder's modal (an iframe on *.sitecorecloud.io).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://*.sitecorecloud.io https://*.sitecore.cloud" }],
      },
    ];
  },
  // App Studio routes allow one path segment and no query: /picker_<key> carries the optional access key.
  async rewrites() {
    return [
      { source: "/picker_:key", destination: "/picker" },
      { source: "/setup_:key", destination: "/setup" },
      { source: "/panel_:key", destination: "/panel" },
      { source: "/ch-info_:key", destination: "/ch-info" },
    ];
  },
};

export default nextConfig;
