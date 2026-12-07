import React, { JSX } from 'react';
import {
  Field,
  RichText as ContentSdkRichText,
  Text,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { cn } from '@/lib/utils';
import { isModernRecipeSite, MR } from '@/lib/modern-recipe-page';
import { isSodexoSite } from '@/lib/sodexo-page';
import '../modern-recipe/modern-recipe.css';

interface RichTextBlockFields {
  Title: Field<string>;
  Body: Field<string>;
}

type RichTextBlockProps = ComponentProps & {
  fields: RichTextBlockFields;
};

const RichTextBlockDefaultComponent = (): JSX.Element => (
  <div className="component rich-text-block">
    <div className="component-content">
      <span className="is-empty-hint">RichTextBlock</span>
    </div>
  </div>
);

function isComunicareArticleBody(page: RichTextBlockProps['page'], body?: string): boolean {
  const route = (
    page as {
      layout?: { sitecore?: { route?: { templateName?: string; templateId?: string } } };
    }
  )?.layout?.sitecore?.route;
  const templateId = String(route?.templateId || '').replace(/[{}-]/g, '').toLowerCase();
  if (route?.templateName === 'Blog Article' || templateId === 'e46dceb2324047e489da1d21569e7d23') {
    return true;
  }
  return Boolean(body && body.includes('Como lidar com a perda auditiva do seu parceiro'));
}

const articleBodyClassName = cn(
  'comunicare-article max-w-none',
  '[&_h2]:mx-auto [&_h2]:mb-6 [&_h2]:mt-14 [&_h2]:max-w-[720px] [&_h2]:text-[32px] [&_h2]:font-extrabold [&_h2]:leading-[1.2] md:[&_h2]:text-[48px] md:[&_h2]:leading-[60px]',
  '[&_h2:first-child]:mt-2',
  '[&_h2]:[color:var(--brand-heading,#595959)] [&_h2]:[font-family:var(--brand-heading-font,inherit)]',
  '[&_p]:mx-auto [&_p]:mb-5 [&_p]:max-w-[720px] [&_p]:text-[18px] [&_p]:leading-[28px] md:[&_p]:text-[20px] md:[&_p]:leading-[30px]',
  '[&_p]:[color:var(--brand-fg,#1d1d1b)] [&_p]:[font-family:var(--brand-body-font,inherit)]',
  '[&_.article-eyebrow]:mx-auto [&_.article-eyebrow]:mb-2 [&_.article-eyebrow]:mt-16 [&_.article-eyebrow]:max-w-[720px] [&_.article-eyebrow]:text-[18px] [&_.article-eyebrow]:font-normal',
  '[&_.article-eyebrow]:[color:var(--brand-heading,#595959)]',
  '[&_.article-card]:my-8 [&_.article-card]:max-w-none [&_.article-card]:rounded-md [&_.article-card]:px-8 [&_.article-card]:py-10 md:[&_.article-card]:px-12',
  '[&_.article-card]:[background:var(--brand-accent,#d2f4f6)]',
  '[&_.article-card_h3]:mb-4 [&_.article-card_h3]:max-w-none [&_.article-card_h3]:text-[22px] [&_.article-card_h3]:font-bold [&_.article-card_h3]:leading-snug',
  '[&_.article-card_h3]:[color:var(--brand-heading,#1d1d1b)] [&_.article-card_p]:mb-4 [&_.article-card_p]:max-w-none [&_.article-card_p:last-child]:mb-0',
  '[&_.article-split]:my-10 [&_.article-split]:grid [&_.article-split]:items-center [&_.article-split]:gap-8 md:[&_.article-split]:grid-cols-[1.1fr_0.9fr]',
  '[&_.article-split_img]:h-auto [&_.article-split_img]:w-full [&_.article-split_img]:rounded-[26px] [&_.article-split_img]:object-cover',
  '[&_.article-close]:my-10 [&_.article-close]:rounded-[26px] [&_.article-close]:px-8 [&_.article-close]:py-8',
  '[&_.article-close]:[background:var(--brand-accent,#d2f4f6)]',
  '[&_h4]:mx-auto [&_h4]:mb-2 [&_h4]:mt-0 [&_h4]:max-w-none [&_h4]:text-[20px] [&_h4]:font-extrabold [&_h4]:leading-6',
  '[&_h4]:[color:var(--brand-fg,#1d1d1b)] [&_h4]:[font-family:var(--brand-heading-font,inherit)]',
  '[&_.article-factors]:mx-auto [&_.article-factors]:my-8 [&_.article-factors]:grid [&_.article-factors]:max-w-[720px] [&_.article-factors]:gap-6 md:[&_.article-factors]:grid-cols-2',
  '[&_.article-factors_p]:max-w-none [&_.article-factors_p]:text-base [&_.article-factors_p]:leading-6',
  '[&_.article-banner]:relative [&_.article-banner]:my-12 [&_.article-banner]:max-w-none',
  '[&_.article-banner_img]:h-auto [&_.article-banner_img]:w-full [&_.article-banner_img]:rounded-[26px] [&_.article-banner_img]:object-cover',
  '[&_.article-banner_h2]:absolute [&_.article-banner_h2]:bottom-8 [&_.article-banner_h2]:left-8 [&_.article-banner_h2]:mb-0 [&_.article-banner_h2]:mt-0 [&_.article-banner_h2]:max-w-[16rem] [&_.article-banner_h2]:text-[28px] [&_.article-banner_h2]:leading-tight [&_.article-banner_h2]:text-white md:[&_.article-banner_h2]:text-[36px]',
  '[&_.article-cta]:mt-4 [&_.article-cta]:inline-flex [&_.article-cta]:rounded-full [&_.article-cta]:px-6 [&_.article-cta]:py-3 [&_.article-cta]:text-sm [&_.article-cta]:font-semibold [&_.article-cta]:no-underline',
  '[&_.article-cta]:[background:var(--brand-primary,#413c3c)] [&_.article-cta]:[color:var(--brand-primary-foreground,#ffffff)]',
  '[&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:space-y-3 [&_ol]:pl-5 [&_ol]:text-[18px] [&_ol]:leading-7',
  '[&_a]:underline'
);

/* Comunicare article — long-form body matching the live article column */
const ComunicareArticleBody = ({
  fields,
  styles,
  renderingIdentifier,
  isEditing,
}: {
  fields: RichTextBlockFields;
  styles?: string;
  renderingIdentifier?: string;
  isEditing?: boolean;
}): JSX.Element => (
  <div className={cn('component rich-text-block', styles)} id={renderingIdentifier}>
    <section className="w-full bg-white px-6 pb-16">
      <div className="mx-auto max-w-[56rem]">
        {(fields.Body?.value || isEditing) && (
          <ContentSdkRichText field={fields.Body} className={articleBodyClassName} />
        )}
      </div>
    </section>
  </div>
);

type SitecoreRoute = {
  context?: { itemPath?: string };
  route?: { itemPath?: string; name?: string };
};

function routeOf(page: RichTextBlockProps['page']): SitecoreRoute | undefined {
  return (
    page as { layout?: { sitecore?: SitecoreRoute } } | undefined
  )?.layout?.sitecore;
}

function isGroupLegalPage(page: RichTextBlockProps['page']): boolean {
  const sitecore = routeOf(page);
  const path = String(sitecore?.context?.itemPath || sitecore?.route?.itemPath || '');
  return /\/legal(\/|$)/i.test(path);
}

const BreadcrumbChevron = (): JSX.Element => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="mx-1 shrink-0">
    <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const legalBodyClassName = cn(
  'max-w-none',
  '[&_h2]:my-[33px] [&_h2]:text-[32px] [&_h2]:font-normal [&_h2]:leading-[1.25] sm:[&_h2]:text-[40px] sm:[&_h2]:leading-[50px]',
  '[&_h2]:[font-family:var(--brand-heading-font,"DM_Sans",sans-serif)]',
  '[&_h3]:my-[30px] [&_h3]:text-[26px] [&_h3]:font-normal [&_h3]:leading-[34px] sm:[&_h3]:text-[30px] sm:[&_h3]:leading-[40px]',
  '[&_h3]:[font-family:var(--brand-heading-font,"DM_Sans",sans-serif)]',
  '[&_p]:mb-6 [&_p]:text-base [&_p]:font-normal [&_p]:leading-7',
  '[&_ul]:list-disc [&_ul]:py-4 [&_ul]:pl-8 [&_ol]:list-decimal [&_ol]:py-4 [&_ol]:pl-8',
  '[&_li]:pb-3 [&_li]:text-base [&_li]:leading-7',
  '[&_a]:font-semibold [&_a]:underline',
  '[&_strong]:font-bold [&_em]:italic'
);

/* Sodexo.com legal column: 1440 shell, 100px inset, title band, then an 8/12 grid. */
export const SodexoLegal = ({ fields, params, page }: RichTextBlockProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  const ink = '#2a295c';

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier} style={{ backgroundColor: '#ffffff', color: ink }}>
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-12 md:px-[100px] md:pb-20 md:pt-20">
        <div className="md:px-[105px]">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center text-base leading-7" style={{ fontFamily: 'var(--brand-body-font, "Open Sans", sans-serif)' }}>
              <li className="flex items-center">
                <a href="/" className="hover:underline">Home</a>
                <BreadcrumbChevron />
              </li>
              <li>
                <a href="/legal" className="hover:underline">Legal</a>
              </li>
            </ol>
          </nav>
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h1"
              className="mb-6 text-[32px] font-normal leading-[42px] md:text-[42px] md:leading-[55px]"
              style={{ color: ink, fontFamily: 'var(--brand-heading-font, "DM Sans", sans-serif)' }}
            />
          )}
        </div>
      </div>
      {(fields.Body?.value || isEditing) && (
        <section className="mx-auto w-full max-w-[1440px] px-4 pb-16 md:px-[100px] md:pb-20">
          <div className="md:grid md:grid-cols-12 md:gap-6">
            <div className="md:col-span-8 md:col-start-3">
              <ContentSdkRichText
                field={fields.Body}
                className={legalBodyClassName}
                style={{ color: ink, fontFamily: 'var(--brand-body-font, "Open Sans", sans-serif)' }}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

/* Modern Recipe legal reading column: serif title, teal ink, same shared body. */
export const ModernRecipe = ({ fields, params, page }: RichTextBlockProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier} style={{ backgroundColor: MR.paper, color: MR.ink, fontFamily: MR.body }}>
      <section className="mx-auto w-full max-w-6xl px-6 py-14 md:px-10 md:py-20">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm" style={{ color: MR.muted }}>
          <ol className="flex items-center">
            <li className="flex items-center">
              <a href="/" className="hover:underline">Home</a>
              <BreadcrumbChevron />
            </li>
            <li>
              <a href="/legal" className="hover:underline">Legal</a>
            </li>
          </ol>
        </nav>
        {(fields.Title?.value || isEditing) && (
          <Text
            field={fields.Title}
            tag="h1"
            className="mb-8 max-w-[18ch] text-4xl font-normal leading-[1.15] md:text-5xl"
            style={{ color: MR.ink, fontFamily: MR.heading }}
          />
        )}
        {(fields.Body?.value || isEditing) && (
          <ContentSdkRichText
            field={fields.Body}
            className={cn(
              'max-w-[40rem]',
              '[&_h2]:mb-4 [&_h2]:mt-12 [&_h2]:text-[32px] [&_h2]:font-normal [&_h2]:leading-tight',
              '[&_h2]:[font-family:var(--mr-heading,"Berlingske_Serif_Display",Georgia,serif)]',
              '[&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-normal [&_h3]:leading-snug',
              '[&_p]:mb-5 [&_p]:text-base [&_p]:leading-7',
              '[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5',
              '[&_a]:underline',
              '[&_strong]:font-medium'
            )}
            style={{ color: MR.ink, fontFamily: MR.body, ['--mr-heading' as string]: MR.heading }}
          />
        )}
      </section>
    </div>
  );
};

function legalChrome(props: RichTextBlockProps): JSX.Element | null {
  if (!isGroupLegalPage(props.page)) return null;
  if (isSodexoSite(props.page)) return SodexoLegal(props);
  if (isModernRecipeSite(props.page)) return ModernRecipe(props);
  return null;
}

/* ────────────────────────────────────────────
   Default — left-aligned, full container width
   ──────────────────────────────────────────── */
export const Default = (props: RichTextBlockProps): JSX.Element => {
  const legal = legalChrome(props);
  if (legal) return legal;
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  if (isComunicareArticleBody(page, fields.Body?.value)) {
    return (
      <ComunicareArticleBody
        fields={fields}
        styles={styles}
        renderingIdentifier={RenderingIdentifier}
        isEditing={isEditing}
      />
    );
  }

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier}>
      <section
        className="w-full px-4 py-12 md:py-16"
        style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}
      >
        <div className="mx-auto max-w-7xl">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h2"
              className="mb-6 text-2xl font-bold md:text-3xl font-[var(--brand-heading-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
          {(fields.Body?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Body}
              className="prose prose-neutral max-w-none font-[var(--brand-body-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   Centered — centered text
   ──────────────────────────────────────────── */
export const Centered = (props: RichTextBlockProps): JSX.Element => {
  const legal = legalChrome(props);
  if (legal) return legal;
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier}>
      <section
        className="w-full px-4 py-12 md:py-16"
        style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}
      >
        <div className="mx-auto max-w-3xl text-center">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h2"
              className="mb-6 text-2xl font-bold md:text-3xl font-[var(--brand-heading-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
          {(fields.Body?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Body}
              className="prose prose-neutral mx-auto max-w-none font-[var(--brand-body-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   Narrow — constrained width for long-form readability
   ──────────────────────────────────────────── */
export const Narrow = (props: RichTextBlockProps): JSX.Element => {
  const legal = legalChrome(props);
  if (legal) return legal;
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier}>
      <section
        className="w-full px-4 py-12 md:py-16"
        style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}
      >
        <div className="mx-auto max-w-2xl">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h2"
              className="mb-6 text-2xl font-bold md:text-3xl font-[var(--brand-heading-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
          {(fields.Body?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Body}
              className="prose prose-neutral max-w-none font-[var(--brand-body-font,inherit)]"
              style={{ color: 'var(--brand-fg, #111111)' }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   Sodexo — article body: heading type, split image+text
   ──────────────────────────────────────────── */
export const Sodexo = (props: RichTextBlockProps): JSX.Element => {
  const legal = legalChrome(props);
  if (legal) return legal;
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <RichTextBlockDefaultComponent />;

  const brandFg = 'var(--brand-fg, #2a295c)';

  return (
    <div className={cn('component rich-text-block', styles)} id={RenderingIdentifier}>
      <section className="w-full" style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}>
        <div className="mx-auto w-full max-w-[1224px] px-4 py-6 sm:px-8 lg:px-24">
          {(fields.Body?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Body}
              className={cn(
                'sodexo-article-rte max-w-none',
                '[&_.ck-content]:max-w-none',
                // Headings — live article uses 40px / weight 400 / heading font
                '[&_h2]:mt-8 [&_h2]:mb-6 [&_h2]:max-w-[810px] [&_h2]:text-[32px] [&_h2]:font-normal [&_h2]:leading-[1.25] [&_h2]:tracking-tight',
                '[&_h2]:[font-family:var(--brand-heading-font,"DM_Sans",sans-serif)]',
                'sm:[&_h2]:text-[40px] sm:[&_h2]:leading-[50px]',
                // Body copy
                '[&_p]:mb-6 [&_p]:max-w-[810px] [&_p]:text-base [&_p]:font-normal [&_p]:leading-7',
                '[&_strong]:font-bold',
                '[&_em]:italic',
                // Horizontal image + text (custom wrapper in Body HTML)
                '[&_.media-split]:mb-12 [&_.media-split]:grid [&_.media-split]:items-center [&_.media-split]:gap-8',
                'md:[&_.media-split]:grid-cols-2 md:[&_.media-split]:gap-10',
                '[&_.media-split]:max-w-none',
                '[&_.media-split_h2]:mt-0 [&_.media-split_h2]:mb-4 [&_.media-split_h2]:max-w-none',
                '[&_.media-split_p]:mb-4 [&_.media-split_p]:max-w-none',
                '[&_.media-split_img]:!my-0 [&_.media-split_img]:aspect-square [&_.media-split_img]:w-full [&_.media-split_img]:rounded-lg [&_.media-split_img]:object-cover',
                // CKEditor / Pages left-right image alignment
                '[&_.image-style-align-left]:float-left [&_.image-style-align-left]:mb-6 [&_.image-style-align-left]:mr-8 [&_.image-style-align-left]:w-[min(48%,480px)]',
                '[&_.image-style-align-right]:float-right [&_.image-style-align-right]:mb-6 [&_.image-style-align-right]:ml-8 [&_.image-style-align-right]:w-[min(48%,480px)]',
                '[&_img[align=left]]:float-left [&_img[align=left]]:mb-6 [&_img[align=left]]:mr-8 [&_img[align=left]]:w-[min(48%,480px)]',
                '[&_img[align=right]]:float-right [&_img[align=right]]:mb-6 [&_img[align=right]]:ml-8 [&_img[align=right]]:w-[min(48%,480px)]',
                '[&_img[style*="float:left"]]:mb-6 [&_img[style*="float:left"]]:mr-8 [&_img[style*="float:left"]]:w-[min(48%,480px)]',
                '[&_img[style*="float: left"]]:mb-6 [&_img[style*="float: left"]]:mr-8 [&_img[style*="float: left"]]:w-[min(48%,480px)]',
                '[&_.ck-content]:after:block [&_.ck-content]:after:clear-both [&_.ck-content]:after:content-[""]',
                // Default images (full-width photos in the article column)
                '[&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg'
              )}
              style={{
                color: brandFg,
                fontFamily: 'var(--brand-body-font, "Open Sans", sans-serif)',
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
};
