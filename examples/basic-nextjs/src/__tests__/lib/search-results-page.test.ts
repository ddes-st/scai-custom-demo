import type { Page } from '@sitecore-content-sdk/nextjs';
import { SEARCH_RESULTS_PAGE_TEMPLATE_ID, isSearchResultsPageRoute } from '@/lib/page-architecture';
import { isSodexoSearchResultsPage } from '@/lib/sodexo-page';

function pageWithRoute(route: Record<string, unknown>, site = 'global'): Page {
  return {
    layout: {
      sitecore: {
        context: { site: { name: site }, itemPath: route.itemPath },
        route,
      },
    },
  } as unknown as Page;
}

describe('Search Results page detection', () => {
  it('matches the Search Results Page template ID', () => {
    expect(
      isSearchResultsPageRoute({
        templateId: SEARCH_RESULTS_PAGE_TEMPLATE_ID,
        templateName: 'Search Results Page',
      })
    ).toBe(true);
  });

  it('keeps the SearchResults path fallback until pages are migrated', () => {
    expect(
      isSodexoSearchResultsPage(
        pageWithRoute({
          name: 'SearchResults',
          itemPath: '/sitecore/content/sodexo-group/global/Home/SearchResults',
          templateName: 'Blank Page Template',
        })
      )
    ).toBe(true);
  });

  it('detects a migrated Search Results Page even when the path changes', () => {
    expect(
      isSodexoSearchResultsPage(
        pageWithRoute({
          name: 'Results',
          itemPath: '/sitecore/content/sodexo-group/global/Home/Results',
          templateId: `{${SEARCH_RESULTS_PAGE_TEMPLATE_ID}}`,
          templateName: 'Search Results Page',
        })
      )
    ).toBe(true);
  });
});
