import React, { JSX } from "react";
import {
  Field,
  Page,
  DesignLibraryApp,
  ImageField,
  LinkField,
  RichTextField,
} from "@sitecore-content-sdk/nextjs";
import Scripts from "src/Scripts";
import SitecoreStyles from "components/content-sdk/SitecoreStyles";
import { AppPlaceholder } from "@sitecore-content-sdk/nextjs";
import componentMap from ".sitecore/component-map";
import { comunicareBrandVars, isComunicareSite } from "@/lib/comunicare-brand-style";
import { isSodexoBrandDetailPage } from "@/lib/sodexo-page";
import { brandStyleVars, getPageBrandStyle, resolveBrandStyle } from "@/lib/sodexo-brand-style";

interface LayoutProps {
  page: Page;
}

export interface PersonFields {
  personFirstName?: Field<string>;
  personLastName?: Field<string>;
  personJobTitle?: Field<string>;
  personProfileImage?: ImageField;
  personBio?: RichTextField;
  personLinkedIn?: LinkField;
}

export interface PersonReference {
  id?: string;
  name?: string;
  url?: string;
  fields?: PersonFields;
}

export interface RouteFields {
  [key: string]: unknown;
  // Site Page fields
  Title?: Field;
  ShowInNavigation?: Field;
  baseMetadataTitle?: Field;
  baseMetadataDescription?: Field;
  baseMetadataKeywords?: Field;
  baseMetadataAuthor?: Field;
  baseOgTitle?: Field;
  baseOgDescription?: Field;
  baseOgImage?: ImageField;
  baseOgType?: Field;
  CanonicalUrl?: LinkField;
  Robots?: Field;
  TwitterTitle?: Field;
  TwitterDescription?: Field;
  TwitterImage?: ImageField;
  TwitterCard?: Field;
  StructuredDataType?: Field;
  GeoSummary?: Field;
  GeoKeyFacts?: Field;
  IncludeInLlmsTxt?: Field;
  EntityName?: Field;
  EntityType?: Field;
  LastReviewedDate?: Field;
  AriaPageLabel?: Field;
  LandmarkTitle?: Field;
  BackgroundColor?: Field;
  ThemeToken?: Field;
  ColorScheme?: Field;
  DisableTracking?: Field;
  PageCategory?: Field;
  ContentGroup?: Field;
  CampaignId?: Field;
  TargetAudience?: Field;
  Persona?: Field;
  Market?: Field;
  PersonalizeSegment?: Field;
  TargetUserGroup?: Field;
  VisibleTo?: Field;
  RequireAuthentication?: Field;
  LibraryId?: Field;
  ExternalId?: Field;
  SourceSystem?: Field;
  ContentOwner?: Field;
  PublishDate?: Field;
  ExpiryDate?: Field;
  BreadcrumbTitle?: Field;
  // Search Results Page
  SearchIndex?: Field;
  SearchPlaceholder?: Field;
  ResultsPerPage?: Field;
  // Error pages
  ErrorCode?: Field;
  ErrorHeading?: Field;
  ErrorMessage?: Field;
  // Redirect Page
  RedirectType?: Field;
  RedirectTarget?: LinkField;
  PreserveQueryString?: Field;
  RedirectActive?: Field;
  RedirectNotes?: Field;
  // Article Page fields
  ArticleContent?: RichTextField;
  ArticleImage?: ImageField;
  ArticleAuthor?: PersonReference;
  ArticlePublicationDate?: Field;
  ArticleKeyTakeaways?: RichTextField;
  ArticleReadTime?: Field;
  // Landing Page — Hero Data
  heroEyebrow?: Field<string>;
  heroHeadline?: Field<string>;
  heroSubhead?: Field<string>;
  heroPrimaryCta?: LinkField;
  heroSecondaryCta?: LinkField;
  heroImage?: ImageField;
  heroVideo?: LinkField;
  // Landing Page — Features Data
  feature1IconName?: Field<string>;
  feature1Title?: Field<string>;
  feature1Description?: RichTextField;
  feature2IconName?: Field<string>;
  feature2Title?: Field<string>;
  feature2Description?: RichTextField;
  feature3IconName?: Field<string>;
  feature3Title?: Field<string>;
  feature3Description?: RichTextField;
  // Landing Page — Stats Data
  stat1Number?: Field<string>;
  stat1Label?: Field<string>;
  stat2Number?: Field<string>;
  stat2Label?: Field<string>;
  stat3Number?: Field<string>;
  stat3Label?: Field<string>;
  // Landing Page — Social Proof Data
  testimonialQuote?: RichTextField;
  testimonialAuthorName?: Field<string>;
  testimonialAuthorTitle?: Field<string>;
  testimonialAuthorImage?: ImageField;
  partnerLogosImage?: ImageField;
  // Landing Page — FAQ Data
  faq1Question?: Field<string>;
  faq1Answer?: RichTextField;
  faq2Question?: Field<string>;
  faq2Answer?: RichTextField;
  faq3Question?: Field<string>;
  faq3Answer?: RichTextField;
  faq4Question?: Field<string>;
  faq4Answer?: RichTextField;
  faq5Question?: Field<string>;
  faq5Answer?: RichTextField;
  // Landing Page — Final CTA Data
  finalCtaHeadline?: Field<string>;
  finalCtaSubhead?: RichTextField;
  finalCtaButton?: LinkField;
  // Brand Page
  brandStyle?: Field<string>;
  brandHeroEyebrow?: Field<string>;
  brandHeroTitle?: Field<string>;
  brandHeroSubtitle?: RichTextField;
  brandHeroImage?: ImageField;
  brandHeroCta?: LinkField;
  brandPillarsTitle?: Field<string>;
  brandPillar1Title?: Field<string>;
  brandPillar1Description?: RichTextField;
  brandPillar1Image?: ImageField;
  brandPillar2Title?: Field<string>;
  brandPillar2Description?: RichTextField;
  brandPillar2Image?: ImageField;
  brandPillar3Title?: Field<string>;
  brandPillar3Description?: RichTextField;
  brandPillar3Image?: ImageField;
  brandPillar4Title?: Field<string>;
  brandPillar4Description?: RichTextField;
  brandPillar4Image?: ImageField;
  brandStoryTitle?: Field<string>;
  brandStoryBody?: RichTextField;
  brandStoryImage?: ImageField;
  brandHighlight1Title?: Field<string>;
  brandHighlight1Body?: RichTextField;
  brandHighlight2Title?: Field<string>;
  brandHighlight2Body?: RichTextField;
  brandHighlight3Title?: Field<string>;
  brandHighlight3Body?: RichTextField;
  brandCtaHeadline?: Field<string>;
  brandCtaSubhead?: RichTextField;
  brandCtaButton?: LinkField;
  brandFaqTitle?: Field<string>;
  brandFaq1Question?: Field<string>;
  brandFaq1Answer?: RichTextField;
  brandFaq2Question?: Field<string>;
  brandFaq2Answer?: RichTextField;
  brandFaq3Question?: Field<string>;
  brandFaq3Answer?: RichTextField;
  brandFaq4Question?: Field<string>;
  brandFaq4Answer?: RichTextField;
  brandFaq5Question?: Field<string>;
  brandFaq5Answer?: RichTextField;
  brandFaq6Question?: Field<string>;
  brandFaq6Answer?: RichTextField;
}

const Layout = ({ page }: LayoutProps): JSX.Element => {
  const { layout, mode } = page;
  const { route } = layout.sitecore;
  const mainClassPageEditing = mode.isEditing ? "editing-mode" : "prod-mode";

  const routeFields = (route?.fields ?? {}) as RouteFields;
  const bgHex = routeFields?.BackgroundColor?.value?.toString?.()?.trim();
  const isValidHex =
    bgHex && /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(bgHex);
  const isComunicare = isComunicareSite(page);
  const brandVars = isComunicare
    ? comunicareBrandVars()
    : isSodexoBrandDetailPage(page)
      ? brandStyleVars(resolveBrandStyle(getPageBrandStyle(page)))
      : undefined;
  const rootStyle = {
    ...brandVars,
    ...(isValidHex ? { backgroundColor: bgHex, minHeight: "100vh" } : undefined),
  };

  return (
    <>
      <Scripts />
      <SitecoreStyles layoutData={layout} />
      {/* root placeholder for the app, which we add components to using route data */}
      <div className={isComunicare ? `${mainClassPageEditing} comunicare-site` : mainClassPageEditing} style={rootStyle}>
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
            <main >             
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
