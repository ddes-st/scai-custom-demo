import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { buildPageMetadata, toCanonicalMetadataFields } from "../src/lib/page-metadata";
import { REDIRECT_PAGE_TEMPLATE_ID, SEARCH_RESULTS_PAGE_TEMPLATE_ID, isSearchResultsPageRoute } from "../src/lib/page-architecture";
import { resolveRedirectPage } from "../src/lib/redirect-page";

describe("portal page metadata", () => {
  test("falls back to Title when canonical SEO fields are empty", () => {
    const metadata = buildPageMetadata({
      fields: { Title: { value: "Brand Hub" } },
    });
    assert.equal(metadata.title, "Brand Hub");
  });

  test("maps retired aliases onto canonical metadata fields", () => {
    const fields = toCanonicalMetadataFields({
      Title: { value: "Title field" },
      metadataTitle: { value: "Retired title" },
      metadataDescription: { value: "Retired description" },
      ogTitle: { value: "Retired OG" },
    });
    const metadata = buildPageMetadata({ fields });
    assert.equal(metadata.title, "Title field");
    assert.equal(metadata.description, "Retired description");
    assert.equal(metadata.openGraph?.title, "Retired OG");
  });
});

describe("portal redirect and search detection", () => {
  test("issues a permanent redirect for an active Redirect Page", () => {
    const result = resolveRedirectPage({
      templateId: REDIRECT_PAGE_TEMPLATE_ID,
      templateName: "Redirect Page",
      fields: {
        RedirectActive: { value: "1" },
        RedirectType: { value: "301" },
        RedirectTarget: { value: { href: "/brand" } },
      },
    });
    assert.deepEqual(result, { href: "/brand", status: 301, permanent: true });
  });

  test("detects the Search Results Page template", () => {
    assert.equal(
      isSearchResultsPageRoute({
        templateId: SEARCH_RESULTS_PAGE_TEMPLATE_ID,
        templateName: "Search Results Page",
      }),
      true
    );
  });
});
