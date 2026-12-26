import { REDIRECT_PAGE_TEMPLATE_ID } from '@/lib/page-architecture';
import { resolveRedirectPage } from '@/lib/redirect-page';

const redirectRoute = {
  templateId: `{${REDIRECT_PAGE_TEMPLATE_ID}}`,
  templateName: 'Redirect Page',
  fields: {
    RedirectActive: { value: '1' },
    RedirectType: { value: '301' },
    RedirectTarget: { value: { href: '/about' } },
    PreserveQueryString: { value: '1' },
  },
};

describe('resolveRedirectPage', () => {
  it('returns a permanent redirect for an active Redirect Page', () => {
    expect(resolveRedirectPage(redirectRoute)).toEqual({
      href: '/about',
      status: 301,
      permanent: true,
    });
  });

  it('preserves the query string when requested', () => {
    expect(
      resolveRedirectPage(redirectRoute, {
        searchParams: { q: 'food', page: '2' },
      })
    ).toMatchObject({ href: '/about?q=food&page=2' });
  });

  it('does not redirect while editing or when RedirectActive is off', () => {
    expect(resolveRedirectPage(redirectRoute, { isEditing: true })).toBeNull();
    expect(
      resolveRedirectPage({
        ...redirectRoute,
        fields: { ...redirectRoute.fields, RedirectActive: { value: '0' } },
      })
    ).toBeNull();
  });

  it('ignores pages that are not Redirect Page templates', () => {
    expect(
      resolveRedirectPage({
        templateName: 'Blank Page Template',
        fields: redirectRoute.fields,
      })
    ).toBeNull();
  });
});
