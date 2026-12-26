import React, { JSX } from "react";
import {
  Field,
  ImageField,
  Page,
  PageMetadataFields,
  DesignLibraryApp,
} from "@sitecore-content-sdk/nextjs";
import Scripts from "src/Scripts";
import SitecoreStyles from "components/content-sdk/SitecoreStyles";
import { AppPlaceholder } from "@sitecore-content-sdk/nextjs";
import componentMap from "src/lib/component-map";

interface LayoutProps {
  page: Page;
}

export interface RouteFields extends PageMetadataFields {
  [key: string]: unknown;
  Title?: Field;
  baseMetadataTitle?: Field<string>;
  baseMetadataDescription?: Field<string>;
  baseMetadataKeywords?: Field<string>;
  baseMetadataAuthor?: Field<string>;
  baseOgTitle?: Field<string>;
  baseOgDescription?: Field<string>;
  baseOgImage?: ImageField;
  baseOgType?: Field<string>;
  CanonicalUrl?: Field;
  Robots?: Field;
  TwitterTitle?: Field;
  TwitterDescription?: Field;
  TwitterImage?: ImageField;
  TwitterCard?: Field;
  DisableTracking?: Field;
  VisibleTo?: Field;
  RedirectType?: Field;
  RedirectTarget?: Field;
  PreserveQueryString?: Field;
  RedirectActive?: Field;
}

const Layout = ({ page }: LayoutProps): JSX.Element => {
  const { layout, mode } = page;
  const { route } = layout.sitecore;
  const mainClassPageEditing = mode.isEditing ? "editing-mode" : "prod-mode";

  return (
    <>
      <Scripts />
      <SitecoreStyles layoutData={layout} />
      {/* root placeholder for the app, which we add components to using route data */}
      <div className={mainClassPageEditing}>
        {mode.isDesignLibrary ? (
          route && (
            <DesignLibraryApp
              page={page}
              rendering={route}
              componentMap={componentMap}
              loadServerImportMap={() => import(".sitecore/import-map.server")}
            />
          )
        ) : (
          <>
            <header>
              <div id="header">
                {route && (
                  <AppPlaceholder
                    page={page}
                    componentMap={componentMap}
                    name="headless-header"
                    rendering={route}
                  />
                )}
              </div>
            </header>
            <main>
              <div id="content">
                {route && (
                  <AppPlaceholder
                    page={page}
                    componentMap={componentMap}
                    name="headless-main"
                    rendering={route}
                  />
                )}
              </div>
            </main>
            <footer>
              <div id="footer">
                {route && (
                  <AppPlaceholder
                    page={page}
                    componentMap={componentMap}
                    name="headless-footer"
                    rendering={route}
                  />
                )}
              </div>
            </footer>
          </>
        )}
      </div>
    </>
  );
};

export default Layout;
