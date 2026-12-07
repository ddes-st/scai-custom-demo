'use client';

import React, { JSX, useRef, useState } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  Text,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { cn } from '@/lib/utils';
import { SmartMedia } from '@/components/uiim/media/SmartMedia';
import { isSodexoAboutPage, isSodexoArticlesPage, isSodexoBrandsPage, isSodexoHelpPage } from '@/lib/sodexo-page';
import { isModernRecipeSite, modernRecipeLayout } from '@/lib/modern-recipe-page';
import { ModernRecipeHeroView } from '@/components/uiim/modern-recipe/ModernRecipeViews';
import { isUsableAboutImageSrc, SODEXO_ABOUT_HERO_IMAGE } from '@/lib/sodexo-about-media';
import { isUsableBrandsImageSrc, SODEXO_BRANDS_HERO_IMAGE } from '@/lib/sodexo-brands-media';

interface HeroBannerFields {
  Title: Field<string>;
  Subtitle: Field<string>;
  HeroImage: ImageField;
  PrimaryLink: LinkField;
  SecondaryLink: LinkField;
}

type HeroBannerProps = ComponentProps & {
  fields: HeroBannerFields;
};

const HeroBannerDefaultComponent = (): JSX.Element => (
  <div className="component hero-banner">
    <div className="component-content">
      <span className="is-empty-hint">HeroBanner</span>
    </div>
  </div>
);

const PrimaryButton = ({
  field,
  isEditing,
}: {
  field: LinkField;
  isEditing?: boolean;
}) => {
  if (!field?.value?.href && !isEditing) return null;
  return (
    <ContentSdkLink
      field={field}
      className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 rounded-[var(--brand-button-radius,0.375rem)]"
      style={{
        backgroundColor: 'var(--brand-primary)',
        color: 'var(--brand-primary-foreground)',
      }}
    />
  );
};

const SecondaryButton = ({
  field,
  isEditing,
}: {
  field: LinkField;
  isEditing?: boolean;
}) => {
  if (!field?.value?.href && !isEditing) return null;
  return (
    <ContentSdkLink
      field={field}
      className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold border border-current bg-transparent transition-opacity hover:opacity-70 rounded-[var(--brand-button-radius,0.375rem)]"
    />
  );
};

/* ────────────────────────────────────────────
   Default — centered text on colored background
   ──────────────────────────────────────────── */
export const ModernRecipe = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page, rendering } = props;
  if (!fields) return <HeroBannerDefaultComponent />;
  const mode = modernRecipeLayout(rendering?.dataSource, fields.Title?.value) === 'band' ? 'band' : 'video';
  return (
    <ModernRecipeHeroView
      id={params?.RenderingIdentifier}
      title={fields.Title}
      subtitle={fields.Subtitle}
      image={fields.HeroImage}
      mode={mode}
      isEditing={page?.mode?.isEditing}
    />
  );
};

export const Default = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (isModernRecipeSite(page)) return ModernRecipe(props);
  if (isSodexoHelpPage(page)) return SodexoSearch(props);
  if (isSodexoArticlesPage(page)) return SodexoArticles(props);
  if (isSodexoAboutPage(page)) return SodexoAbout(props);
  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section
        className="flex min-h-[80vh] w-full items-center justify-center px-4 py-20 text-center"
        style={{
          backgroundColor: 'var(--brand-header-bg, #1a1a2e)',
          color: 'var(--brand-header-fg, #ffffff)',
        }}
      >
        <div className="mx-auto max-w-4xl space-y-6">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h1"
              className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-[var(--brand-heading-font,inherit)]"
            />
          )}
          {(fields.Subtitle?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Subtitle}
              className="mx-auto max-w-2xl text-lg opacity-90"
            />
          )}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <PrimaryButton field={fields.PrimaryLink} isEditing={isEditing} />
            <SecondaryButton field={fields.SecondaryLink} isEditing={isEditing} />
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   SplitImageText — 50/50 grid
   ──────────────────────────────────────────── */
export const SplitImageText = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section
        className="w-full"
        style={{
          backgroundColor: 'var(--brand-bg, #ffffff)',
          color: 'var(--brand-fg, #111111)',
        }}
      >
        <div className="mx-auto grid min-h-[60vh] max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:px-6">
          <div className="space-y-6">
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-4xl font-bold tracking-tight sm:text-5xl font-[var(--brand-heading-font,inherit)]"
              />
            )}
            {(fields.Subtitle?.value || isEditing) && (
              <ContentSdkRichText
                field={fields.Subtitle}
                className="max-w-lg text-lg opacity-80"
              />
            )}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <PrimaryButton field={fields.PrimaryLink} isEditing={isEditing} />
              <SecondaryButton field={fields.SecondaryLink} isEditing={isEditing} />
            </div>
          </div>
          <div className="relative h-full min-h-[400px] overflow-hidden rounded-[var(--brand-card-radius,0.75rem)]">
            {(fields.HeroImage?.value?.src || isEditing) && (
              <SmartMedia
                field={fields.HeroImage}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   BackgroundImage — full-bleed image with overlay
   ──────────────────────────────────────────── */
export const BackgroundImage = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (isSodexoHelpPage(page)) return SodexoSearch(props);
  if (isSodexoArticlesPage(page)) return SodexoArticles(props);
  if (isSodexoAboutPage(page)) return SodexoAbout(props);
  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden">
        {/* Background image */}
        {(fields.HeroImage?.value?.src || isEditing) && (
          <div className="absolute inset-0">
            <SmartMedia
              field={fields.HeroImage}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        )}
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/60" />
        {/* Content */}
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-20 text-center text-white">
          <div className="space-y-6">
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-[var(--brand-heading-font,inherit)]"
              />
            )}
            {(fields.Subtitle?.value || isEditing) && (
              <ContentSdkRichText
                field={fields.Subtitle}
                className="mx-auto max-w-2xl text-lg opacity-90"
              />
            )}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <PrimaryButton field={fields.PrimaryLink} isEditing={isEditing} />
              <SecondaryButton field={fields.SecondaryLink} isEditing={isEditing} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   VideoBackground — poster image with video overlay indicator
   ──────────────────────────────────────────── */
export const VideoBackground = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden">
        {/* Poster / background image */}
        {(fields.HeroImage?.value?.src || isEditing) && (
          <div className="absolute inset-0">
            <SmartMedia
              field={fields.HeroImage}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        )}
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/60" />
        {/* Play indicator */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full opacity-80"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="var(--brand-primary-foreground, #fff)"
            >
              <polygon points="6,3 20,12 6,21" />
            </svg>
          </div>
        </div>
        {/* Content */}
        <div className="relative z-20 mx-auto max-w-4xl px-4 py-20 text-center text-white">
          <div className="space-y-6">
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-[var(--brand-heading-font,inherit)]"
              />
            )}
            {(fields.Subtitle?.value || isEditing) && (
              <ContentSdkRichText
                field={fields.Subtitle}
                className="mx-auto max-w-2xl text-lg opacity-90"
              />
            )}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <PrimaryButton field={fields.PrimaryLink} isEditing={isEditing} />
              <SecondaryButton field={fields.SecondaryLink} isEditing={isEditing} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   Minimal — text-only, generous padding
   ──────────────────────────────────────────── */
export const Minimal = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section
        className="w-full py-24 px-4 md:py-32"
        style={{
          backgroundColor: 'var(--brand-bg, #ffffff)',
          color: 'var(--brand-fg, #111111)',
        }}
      >
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h1"
              className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-[var(--brand-heading-font,inherit)]"
            />
          )}
          {(fields.Subtitle?.value || isEditing) && (
            <ContentSdkRichText
              field={fields.Subtitle}
              className="mx-auto max-w-2xl text-lg opacity-80"
            />
          )}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <PrimaryButton field={fields.PrimaryLink} isEditing={isEditing} />
            <SecondaryButton field={fields.SecondaryLink} isEditing={isEditing} />
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   Sodexo — full-bleed autoplaying video, left-aligned heading, play/pause toggle
   ──────────────────────────────────────────── */
const SODEXO_HERO_VIDEO_SRC =
  'https://ddes.sitecoresandbox.cloud/api/public/content/106592-hero-video?v=0dfcc3e4';

export const Sodexo = (props: HeroBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  if (isSodexoHelpPage(page)) return SodexoSearch(props);
  if (isSodexoArticlesPage(page)) return SodexoArticles(props);
  if (isSodexoAboutPage(page)) return SodexoAbout(props);
  if (isSodexoBrandsPage(page)) return SodexoBrands(props);
  if (!fields) return <HeroBannerDefaultComponent />;

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="relative flex w-full items-end overflow-hidden" style={{ minHeight: '440px' }}>
        <div className="absolute inset-0">
          {isEditing ? (
            (fields.HeroImage?.value?.src || isEditing) && (
              <SmartMedia field={fields.HeroImage} fill sizes="100vw" className="object-cover" />
            )
          ) : (
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src={SODEXO_HERO_VIDEO_SRC}
              poster={fields.HeroImage?.value?.src}
              autoPlay
              loop
              muted
              playsInline
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="max-w-2xl">
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl"
                style={{ fontFamily: 'var(--brand-heading-font, "DM Sans", sans-serif)' }}
              />
            )}
          </div>
        </div>
        {/* Play / pause indicator — bottom-right, aligned to the same page container as the text */}
        {!isEditing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <button
              type="button"
              onClick={togglePlayback}
              className="pointer-events-auto ml-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/60 bg-black/30 text-white transition-opacity hover:opacity-80"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,3 20,12 6,21" />
                </svg>
              )}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   SodexoAbout — split text + image, breadcrumb, no video
   Used only on the About page. Does not replace the homepage Sodexo hero.
   ──────────────────────────────────────────── */
export const SodexoAbout = ({ fields, params, page }: HeroBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <HeroBannerDefaultComponent />;

  const brandFg = 'var(--brand-fg, #2a295c)';
  const headingFont = 'var(--brand-heading-font, "DM Sans", sans-serif)';
  const bodyFont = 'var(--brand-body-font, "Open Sans", sans-serif)';

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="w-full" style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}>
        <div className="mx-auto grid max-w-[1224px] items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-16">
          <div>
            <nav className="mb-4 text-sm" aria-label="Breadcrumb" style={{ color: brandFg, fontFamily: bodyFont }}>
              <ol className="flex flex-wrap items-center gap-2 opacity-70">
                <li>
                  <a href="/" className="hover:opacity-70">Home</a>
                </li>
                <li aria-hidden="true">›</li>
                <li>About Us</li>
              </ol>
            </nav>
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-[32px] font-normal leading-tight tracking-tight sm:text-[42px] sm:leading-[1.15]"
                style={{ color: brandFg, fontFamily: headingFont }}
              />
            )}
            {(fields.Subtitle?.value || isEditing) && (
              <ContentSdkRichText
                field={fields.Subtitle}
                className="mt-4 max-w-md text-base leading-7"
                style={{ color: brandFg, fontFamily: bodyFont }}
              />
            )}
          </div>
          <div className="relative min-h-[280px] overflow-hidden sm:min-h-[400px] lg:min-h-[480px]">
            {isEditing || isUsableAboutImageSrc(fields.HeroImage?.value?.src) ? (
              <SmartMedia
                field={fields.HeroImage}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={SODEXO_ABOUT_HERO_IMAGE}
                alt="About Sodexo Group"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   SodexoArticles — breadcrumb + page title only (Articles listing)
   ──────────────────────────────────────────── */
export const SodexoArticles = ({ fields, params, page }: HeroBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <HeroBannerDefaultComponent />;

  const brandFg = 'var(--brand-fg, #2a295c)';
  const headingFont = 'var(--brand-heading-font, "DM Sans", sans-serif)';
  const bodyFont = 'var(--brand-body-font, "Open Sans", sans-serif)';

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="w-full" style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <nav
            className="mb-2 flex items-center gap-1.5 text-xs"
            aria-label="Breadcrumb"
            style={{ color: brandFg, fontFamily: bodyFont }}
          >
            <a href="/" className="opacity-60 transition-opacity hover:opacity-100">
              Home
            </a>
            <span className="opacity-40">&gt;</span>
            <span className="font-medium">Blog</span>
          </nav>
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h1"
              className="text-3xl font-bold sm:text-4xl"
              style={{ color: brandFg, fontFamily: headingFont }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   SodexoSearch — help landing title
   ──────────────────────────────────────────── */
export const SodexoSearch = ({ fields, params, page }: HeroBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <HeroBannerDefaultComponent />;

  return (
    <div className={cn('component hero-banner', styles)} id={RenderingIdentifier}>
      <section className="w-full" style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}>
        <div className="mx-auto max-w-5xl px-4 pb-4 pt-16 sm:px-6 lg:px-8">
          {(fields.Title?.value || isEditing) && (
            <Text
              field={fields.Title}
              tag="h1"
              className="text-4xl font-bold tracking-tight sm:text-5xl"
              style={{
                color: 'var(--brand-fg, #2a295c)',
                fontFamily: 'var(--brand-heading-font, "DM Sans", sans-serif)',
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
};

/* ────────────────────────────────────────────
   SodexoBrands — split hero with breadcrumb + outlined CTA
   Used only on the Brands page.
   ──────────────────────────────────────────── */
export const SodexoBrands = ({ fields, params, page }: HeroBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;
  if (!fields) return <HeroBannerDefaultComponent />;

  const brandFg = 'var(--brand-fg, #2a295c)';
  const headingFont = 'var(--brand-heading-font, "DM Sans", sans-serif)';
  const bodyFont = 'var(--brand-body-font, "Open Sans", sans-serif)';

  return (
    <div className={cn('component hero-banner [&_a]:cursor-pointer [&_button]:cursor-pointer', styles)} id={RenderingIdentifier}>
      <section className="w-full" style={{ backgroundColor: 'var(--brand-bg, #ffffff)' }}>
        <div className="mx-auto grid max-w-[1224px] items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-16">
          <div>
            <nav className="mb-4 text-sm" aria-label="Breadcrumb" style={{ color: brandFg, fontFamily: bodyFont }}>
              <ol className="flex flex-wrap items-center gap-2 opacity-70">
                <li>
                  <a href="/" className="hover:opacity-70">Home</a>
                </li>
                <li aria-hidden="true">›</li>
                <li>What we do</li>
                <li aria-hidden="true">›</li>
                <li>Food brands</li>
              </ol>
            </nav>
            {(fields.Title?.value || isEditing) && (
              <Text
                field={fields.Title}
                tag="h1"
                className="text-[32px] font-normal leading-tight tracking-tight sm:text-[42px] sm:leading-[1.15]"
                style={{ color: brandFg, fontFamily: headingFont }}
              />
            )}
            {(fields.Subtitle?.value || isEditing) && (
              <ContentSdkRichText
                field={fields.Subtitle}
                className="mt-4 max-w-xl text-base leading-7"
                style={{ color: brandFg, fontFamily: bodyFont }}
              />
            )}
            {(fields.PrimaryLink?.value?.href || isEditing) && (
              <ContentSdkLink
                field={fields.PrimaryLink}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-70"
                style={{ color: brandFg, borderColor: brandFg, fontFamily: bodyFont }}
              >
                {fields.PrimaryLink?.value?.text || 'Contact us'}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </ContentSdkLink>
            )}
          </div>
          <div className="relative min-h-[280px] overflow-hidden sm:min-h-[400px] lg:min-h-[480px]">
            {isEditing || isUsableBrandsImageSrc(fields.HeroImage?.value?.src) ? (
              <SmartMedia
                field={fields.HeroImage}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                poster={SODEXO_BRANDS_HERO_IMAGE}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={SODEXO_BRANDS_HERO_IMAGE}
                alt="Food brands"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

