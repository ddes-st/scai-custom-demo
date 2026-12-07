'use client';

import React, { JSX, useRef, useState } from 'react';
import {
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Link as ContentSdkLink,
  RichText as ContentSdkRichText,
  Text,
  Field,
} from '@sitecore-content-sdk/nextjs';
import { MR, MR_HERO_VIDEO, type ModernRecipeLayout } from '@/lib/modern-recipe-page';
import './modern-recipe.css';

const shell = (children: React.ReactNode, id?: string): JSX.Element => (
  <div className="component modern-recipe" id={id} style={{ fontFamily: MR.body, color: MR.ink }}>
    {children}
  </div>
);

const hasLink = (field?: LinkField): field is LinkField =>
  Boolean(field?.value?.href || field?.value?.text);

const TextLink = ({ field, light }: { field?: LinkField; light?: boolean }) => {
  if (!hasLink(field)) return null;
  return (
    <ContentSdkLink
      field={field}
      className="mt-6 inline-flex items-center gap-2 text-sm hover:underline"
      style={{ color: light ? '#ffffff' : MR.deep }}
    />
  );
};

const headingStyle = { fontFamily: MR.heading, fontWeight: 400 as const };

function preferredIndex(value: string | undefined, order: string[]): number {
  const text = String(value || '').toLowerCase();
  const index = order.findIndex((entry) => text.includes(entry));
  return index === -1 ? order.length : index;
}

export function ModernRecipeHeroView({
  title,
  subtitle,
  image,
  id,
  mode,
  isEditing,
}: {
  title?: Field<string>;
  subtitle?: Field<string>;
  image?: ImageField;
  id?: string;
  mode: 'video' | 'band';
  isEditing?: boolean;
}): JSX.Element {
  if (mode === 'band') {
    return shell(
      <section className="bg-white px-4 py-8 md:px-10 md:py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 text-white md:grid-cols-2 md:items-center md:px-12 md:py-14" style={{ backgroundColor: MR.deep }}>
          <Text field={title} tag="h1" className="text-4xl leading-[1.1] md:text-5xl" style={headingStyle} />
          <div className="border-t border-white/50 pt-4">
            <ContentSdkRichText field={subtitle} className="text-sm leading-7 md:text-base" />
          </div>
        </div>
      </section>,
      id
    );
  }

  return <ModernRecipeVideoHero title={title} subtitle={subtitle} image={image} id={id} isEditing={isEditing} />;
}

function ModernRecipeVideoHero({
  title,
  subtitle,
  image,
  id,
  isEditing,
}: {
  title?: Field<string>;
  subtitle?: Field<string>;
  image?: ImageField;
  id?: string;
  isEditing?: boolean;
}): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return shell(
    <section className="relative min-h-[560px] overflow-hidden md:min-h-[640px]">
      {isEditing ? (
        image?.value?.src && <ContentSdkImage field={image} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={MR_HERO_VIDEO}
          poster={image?.value?.src}
          autoPlay
          loop
          muted
          playsInline
        />
      )}
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative mx-auto flex min-h-[560px] max-w-3xl flex-col items-center justify-center px-6 py-28 text-center text-white md:min-h-[640px]">
        <p className="mb-4 text-xs tracking-[0.18em]">WHO WE ARE</p>
        <Text field={title} tag="h1" className="text-5xl leading-[1.05] md:text-6xl" style={headingStyle} />
        <ContentSdkRichText field={subtitle} className="mt-6 max-w-xl text-sm leading-7 md:text-base" />
      </div>
      {!isEditing && (
        <button
          type="button"
          onClick={togglePlayback}
          className="absolute bottom-6 right-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-sm"
          style={{ color: MR.ink }}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
        >
          {isPlaying ? 'II' : '▶'}
        </button>
      )}
    </section>,
    id
  );
}

export function ModernRecipeFeatureView({
  eyebrow,
  title,
  description,
  image,
  link,
  id,
  layout,
  imageFirst,
}: {
  eyebrow?: Field<string>;
  title?: Field<string>;
  description?: Field<string>;
  image?: ImageField;
  link?: LinkField;
  id?: string;
  layout: ModernRecipeLayout;
  imageFirst?: boolean;
}): JSX.Element {
  const showEyebrow = eyebrow?.value && !String(eyebrow.value).startsWith('mr-');
  const heading = (
    <Text field={title} tag="h2" className="text-4xl leading-tight md:text-[40px]" style={{ ...headingStyle, color: MR.ink }} />
  );
  const copy = <ContentSdkRichText field={description} className="mt-4 space-y-4 text-sm leading-7 md:text-base" style={{ color: MR.ink }} />;

  if (layout === 'split') {
    return shell(
      <section className="bg-white px-6 py-16 md:px-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-16">
          {heading}
          <div>
            {copy}
            <TextLink field={link} />
          </div>
        </div>
      </section>,
      id
    );
  }

  if (layout === 'mint') {
    return shell(
      <section className="px-6 py-16 md:px-16 md:py-20" style={{ backgroundColor: MR.mint }}>
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 md:items-center">
          {heading}
          {copy}
        </div>
      </section>,
      id
    );
  }

  if (layout === 'card') {
    return shell(
      <section className="bg-white px-4 py-6 md:px-10">
        {showEyebrow && (
          <Text field={eyebrow} tag="h2" className="mx-auto mb-6 max-w-6xl text-4xl md:text-[40px]" style={headingStyle} />
        )}
        <div className="mx-auto grid max-w-6xl overflow-hidden md:grid-cols-2">
          <div className="flex flex-col justify-center px-8 py-12 text-white md:px-12" style={{ backgroundColor: MR.deep }}>
            <Text field={title} tag="h2" className="text-3xl leading-tight md:text-4xl" style={headingStyle} />
            <div className="text-white/90">{copy}</div>
            <TextLink field={link} light />
          </div>
          {(image?.value?.src) && <ContentSdkImage field={image} className="h-full min-h-[320px] w-full object-cover" />}
        </div>
      </section>,
      id
    );
  }

  const photo = image?.value?.src ? <ContentSdkImage field={image} className="h-full min-h-[320px] w-full object-cover" /> : null;
  const text = (
    <div className="flex flex-col justify-center px-2 py-8 md:px-10">
      {heading}
      {copy}
      <TextLink field={link} />
    </div>
  );
  const first = imageFirst === false ? text : photo;
  const second = imageFirst === false ? photo : text;

  return shell(
    <section className="bg-white px-6 py-10 md:px-16 md:py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
        {first}
        {second}
      </div>
    </section>,
    id
  );
}

export function ModernRecipePillarsView({
  title,
  items,
  id,
}: {
  title?: Field<string>;
  items: { title?: Field<string>; description?: Field<string> }[];
  id?: string;
}): JSX.Element {
  return shell(
    <section className="bg-white px-6 py-16 md:px-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <Text field={title} tag="h2" className="mb-12 text-4xl md:text-[40px]" style={{ ...headingStyle, color: MR.ink }} />
        <div className="grid gap-10 md:grid-cols-3">
          {[...items]
            .sort(
              (a, b) =>
                preferredIndex(a.title?.value, ['everyday delicious', 'memorable', 'ingredients']) -
                preferredIndex(b.title?.value, ['everyday delicious', 'memorable', 'ingredients'])
            )
            .map((item, index) => (
            <article key={index}>
              <Text field={item.title} tag="h3" className="text-xl" style={headingStyle} />
              <ContentSdkRichText field={item.description} className="mt-3 text-sm leading-7" style={{ color: MR.ink }} />
            </article>
          ))}
        </div>
      </div>
    </section>,
    id
  );
}

export function ModernRecipeCardsView({
  title,
  titleField,
  cards,
  id,
  layout,
}: {
  title?: string;
  titleField?: Field<string>;
  cards: { title?: Field<string>; description?: Field<string>; image?: ImageField; link?: LinkField }[];
  id?: string;
  layout: ModernRecipeLayout;
}): JSX.Element {
  if (layout === 'instagram') {
    return shell(
      <section className="bg-white px-6 py-16 md:px-16">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-6">
          <Text field={titleField} tag="h2" className="text-4xl md:text-[40px]" style={headingStyle} />
          <a href="https://www.instagram.com/modernrecipeliving/" className="border px-4 py-2 text-sm" style={{ borderColor: MR.ink, color: MR.ink }}>
            Follow us
          </a>
        </div>
        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {cards.map((card, index) => (
            <a key={index} href={card.link?.value?.href || 'https://www.instagram.com/modernrecipeliving/'} className="block aspect-square overflow-hidden bg-[#e7eeec]">
              {card.image?.value?.src && <ContentSdkImage field={card.image} className="h-full w-full object-cover" />}
            </a>
          ))}
        </div>
      </section>,
      id
    );
  }

  if (layout === 'tabs') {
    const ordered = [...cards].sort(
      (a, b) =>
        preferredIndex(a.title?.value, ['restaurant', 'market', 'kitchenette', 'caf', 'catering', 'smart fridge']) -
        preferredIndex(b.title?.value, ['restaurant', 'market', 'kitchenette', 'caf', 'catering', 'smart fridge'])
    );
    return <SolutionTabs titleField={titleField} cards={ordered} id={id} />;
  }

  if (layout === 'start') {
    return shell(
      <section className="px-6 py-14 md:px-16" style={{ backgroundColor: MR.mint }}>
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
          <Text field={titleField} tag="h2" className="text-4xl" style={headingStyle} />
          {cards.map((card, index) => (
            <article key={index}>
              <Text field={card.title} tag="h3" className="text-3xl" style={headingStyle} />
              <ContentSdkRichText field={card.description} className="mt-4 space-y-2 text-sm leading-7 [&_a]:underline" style={{ color: MR.ink }} />
            </article>
          ))}
        </div>
      </section>,
      id
    );
  }

  if (layout === 'articles') {
    return shell(
      <section className="bg-white px-6 py-16 md:px-16">
        <Text field={titleField} tag="h2" className="mx-auto mb-10 max-w-6xl text-4xl" style={headingStyle} />
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
          {[...cards]
            .sort(
              (a, b) =>
                preferredIndex(a.title?.value, ['snack trends', 'seasonal', 'everyday experiences']) -
                preferredIndex(b.title?.value, ['snack trends', 'seasonal', 'everyday experiences'])
            )
            .map((card, index) => (
            <article key={index}>
              {card.image?.value?.src && <ContentSdkImage field={card.image} className="mb-4 aspect-square w-full object-cover" />}
              <Text field={card.title} tag="h3" className="text-2xl leading-snug" style={headingStyle} />
              <TextLink field={card.link} />
            </article>
          ))}
        </div>
      </section>,
      id
    );
  }

  return shell(
    <section className="bg-white px-6 py-8 md:px-16 md:py-12">
      {titleField?.value && (
        <Text field={titleField} tag="h2" className="mx-auto mb-8 max-w-6xl text-4xl" style={headingStyle} />
      )}
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
        {[...cards]
          .sort(
            (a, b) =>
              preferredIndex(a.title?.value, ['employee experience', 'plant-forward', 'hybrid']) -
              preferredIndex(b.title?.value, ['employee experience', 'plant-forward', 'hybrid'])
          )
          .map((card, index) => (
          <article key={index} className="flex flex-col">
            {card.image?.value?.src && <ContentSdkImage field={card.image} className="aspect-[16/10] w-full object-cover" />}
            <div className="flex flex-1 flex-col py-5">
              <Text field={card.title} tag="h3" className="text-2xl leading-snug" style={headingStyle} />
              <ContentSdkRichText field={card.description} className="mt-3 text-sm leading-7" style={{ color: MR.ink }} />
              <TextLink field={card.link} />
            </div>
          </article>
        ))}
      </div>
      {!titleField && title ? <span className="sr-only">{title}</span> : null}
    </section>,
    id
  );
}

function SolutionTabs({
  cards,
  id,
}: {
  titleField?: Field<string>;
  cards: { title?: Field<string>; description?: Field<string>; image?: ImageField; link?: LinkField }[];
  id?: string;
}): JSX.Element {
  const [active, setActive] = useState(0);
  const current = cards[active] || cards[0];

  return shell(
    <section className="bg-white px-6 py-16 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap gap-x-8 gap-y-3 border-b" style={{ borderColor: '#d5e4e0' }}>
          {cards.map((card, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActive(index)}
              className="pb-3 text-sm"
              style={{
                color: MR.ink,
                borderBottom: index === active ? `2px solid ${MR.deep}` : '2px solid transparent',
              }}
            >
              <Text field={card.title} />
            </button>
          ))}
        </div>
        {current && (
          <div className="grid items-center gap-8 py-8 md:grid-cols-2">
            {current.image?.value?.src && <ContentSdkImage field={current.image} className="aspect-[16/9] w-full object-cover" />}
            <div>
              <Text field={current.title} tag="h3" className="text-3xl" style={headingStyle} />
              <ContentSdkRichText field={current.description} className="mt-4 text-sm leading-7" />
              <TextLink field={current.link} />
            </div>
          </div>
        )}
      </div>
    </section>,
    id
  );
}

export function ModernRecipeGalleryView({
  caption,
  image,
  id,
}: {
  caption?: Field<string>;
  image?: ImageField;
  id?: string;
}): JSX.Element {
  return (
    <ModernRecipeCardsView
      id={id}
      titleField={caption}
      layout="instagram"
      cards={[{ image, link: { value: { href: 'https://www.instagram.com/modernrecipeliving/', text: 'Follow us' } } }]}
    />
  );
}

const NAV_ORDER = ['about us', 'our solutions', 'local flavors', 'blogs', 'blog', 'contact us'];

export function ModernRecipeHeaderView({
  logo,
  links,
  ctaLabel,
  ctaLink,
  id,
  overlay,
}: {
  logo?: ImageField;
  links: { text?: Field<string>; link?: LinkField }[];
  ctaLabel?: Field<string>;
  ctaLink?: LinkField;
  id?: string;
  overlay?: boolean;
}): JSX.Element {
  const ordered = [...links].sort((a, b) => {
    const ai = NAV_ORDER.indexOf(String(a.text?.value || a.link?.value?.text || '').toLowerCase());
    const bi = NAV_ORDER.indexOf(String(b.text?.value || b.link?.value?.text || '').toLowerCase());
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
  const hasContact = ordered.some((item) => /contact/i.test(String(item.link?.value?.text || item.text?.value || '')));

  return shell(
    <header
      className={overlay ? 'absolute inset-x-0 top-0 z-20' : 'relative border-b bg-white'}
      style={{ borderColor: overlay ? 'transparent' : '#d7e6e2', color: overlay ? '#ffffff' : MR.ink }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-5">
        <a href="/" aria-label="Modern Recipe" className="inline-flex border px-3 py-2" style={{ borderColor: 'currentColor' }}>
          {logo?.value?.src ? (
            <ContentSdkImage field={logo} className={`h-7 w-auto ${overlay ? 'brightness-0 invert' : ''}`} />
          ) : (
            <span className="text-sm tracking-wide">modern recipe</span>
          )}
        </a>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          {ordered.map((item, index) => (
            <ContentSdkLink key={index} field={item.link || { value: { href: '#', text: item.text?.value || '' } }} />
          ))}
          {!hasContact && hasLink(ctaLink) && <ContentSdkLink field={ctaLink} />}
          {!hasContact && !hasLink(ctaLink) && ctaLabel?.value && <span>{ctaLabel.value}</span>}
        </nav>
      </div>
    </header>,
    id
  );
}

const footerLink = (text: string, href: string): LinkField => ({ value: { href, text } });

export function ModernRecipeFooterView({ logo, id }: { logo?: ImageField; id?: string }): JSX.Element {
  const about = footerLink('Who we are', '/About');
  const column = (label: string, links: LinkField[]) => (
    <div>
      <p className="mb-3 text-sm" style={headingStyle}>{label}</p>
      <ul className="space-y-2 text-sm">
        {links.map((link) => (
          <li key={link.value.text}>
            <ContentSdkLink field={link} className="hover:underline" />
          </li>
        ))}
      </ul>
    </div>
  );

  return shell(
    <footer style={{ backgroundColor: MR.footer, color: '#ffffff' }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          {logo?.value?.src ? (
            <ContentSdkImage field={logo} className="h-8 w-auto brightness-0 invert" />
          ) : (
            <p className="text-sm tracking-wide">modern recipe</p>
          )}
          <div className="mt-6 flex gap-4 text-sm">
            <a href="https://www.linkedin.com/showcase/modern-recipe-sdxo/" className="hover:underline">LinkedIn</a>
            <a href="https://www.instagram.com/modernrecipeliving/" className="hover:underline">Instagram</a>
          </div>
        </div>
        {column('About us', [
          about,
          footerLink('Our solutions', 'https://www.modernrecipe.sodexo.com/solutions'),
          footerLink('Blogs', 'https://www.modernrecipe.sodexo.com/blogs'),
          footerLink('Recipes', 'https://www.modernrecipe.sodexo.com/recipes'),
        ])}
        {column("Let's talk", [
          footerLink('Contact us', 'https://www.modernrecipe.sodexo.com/contact-us'),
        ])}
      </div>
      <div className="border-t border-white/20 px-6 py-4 text-xs text-white/80">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-2">
          <span>© 2024 Sodexo. All rights reserved</span>
          <a href="https://www.modernrecipe.sodexo.com/legal/terms-and-conditions">Terms & conditions</a>
          <a href="https://www.modernrecipe.sodexo.com/legal/cookie-policy">Cookie policy</a>
          <a href="https://www.modernrecipe.sodexo.com/legal/copyright-policy">Copyright policy</a>
          <a href="https://www.modernrecipe.sodexo.com/legal/global-data-protection-policy">Global data protection policy</a>
          <a href="https://www.modernrecipe.sodexo.com/legal/privacy-policy">Privacy policy</a>
          <a href="https://www.modernrecipe.sodexo.com/legal/sitemap">Sitemap</a>
        </div>
      </div>
    </footer>,
    id
  );
}

export function ModernRecipeTabsView({
  tabs,
  id,
}: {
  tabs: { label?: Field<string>; link?: LinkField }[];
  id?: string;
}): JSX.Element {
  return shell(
    <nav className="border-y bg-white px-6 py-4" style={{ borderColor: '#d7e4df' }} id={id}>
      <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-3 text-sm">
        {tabs.map((tab, index) => (
          <li key={index}>
            {tab.link?.value?.href ? (
              <ContentSdkLink field={tab.link} className="hover:underline" style={{ color: MR.ink }} />
            ) : (
              <Text field={tab.label} tag="span" />
            )}
          </li>
        ))}
      </ul>
    </nav>,
    id
  );
}
