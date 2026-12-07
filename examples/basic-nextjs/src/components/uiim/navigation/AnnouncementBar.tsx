import React, { JSX } from 'react';
import {
  Field,
  Link as ContentSdkLink,
  LinkField,
  Text,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { cn } from '@/lib/utils';

interface AnnouncementBarFields {
  Message: Field<string>;
  BarLink: LinkField;
  BackgroundColor: Field<string>;
}

type AnnouncementBarProps = ComponentProps & {
  fields: AnnouncementBarFields;
};

const AnnouncementBarDefaultComponent = (): JSX.Element => (
  <div className="component announcement-bar">
    <div className="component-content">
      <span className="is-empty-hint">AnnouncementBar</span>
    </div>
  </div>
);

/**
 * Maps the BackgroundColor token to CSS variable-based styles.
 * Accepted tokens: "primary", "accent", "dark". Falls back to accent.
 */
function getBarStyles(token?: string): { bg: string; text: string } {
  switch (token?.toLowerCase()) {
    case 'primary':
      return { bg: 'bg-[var(--brand-primary)]', text: 'text-[var(--brand-primary-foreground)]' };
    case 'dark':
      return { bg: 'bg-[var(--brand-dark)]', text: 'text-[var(--brand-dark-foreground)]' };
    case 'accent':
    default:
      return { bg: 'bg-[var(--brand-accent)]', text: 'text-[var(--brand-accent-foreground)]' };
  }
}

export const Default = ({ fields, params, page }: AnnouncementBarProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (!fields) return <AnnouncementBarDefaultComponent />;

  const barStyles = getBarStyles(fields.BackgroundColor?.value);

  return (
    <div
      className={cn('component announcement-bar', styles)}
      id={RenderingIdentifier}
    >
      <div
        className={cn(
          'w-full py-2 px-4 text-center text-sm',
          barStyles.bg,
          barStyles.text
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3">
          {(fields.Message?.value || isEditing) && (
            <Text field={fields.Message} tag="span" />
          )}
          {(fields.BarLink?.value?.href || isEditing) && (
            <ContentSdkLink
              field={fields.BarLink}
              className="underline font-medium hover:opacity-80 transition-opacity"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const Highlight = ({ fields, params, page }: AnnouncementBarProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (!fields) return <AnnouncementBarDefaultComponent />;

  const barStyles = getBarStyles(fields.BackgroundColor?.value);

  return (
    <div
      className={cn('component announcement-bar', styles)}
      id={RenderingIdentifier}
    >
      <div
        className={cn(
          'w-full py-3 px-4 text-center text-sm font-bold tracking-wide uppercase',
          barStyles.bg,
          barStyles.text
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3">
          {(fields.Message?.value || isEditing) && (
            <Text field={fields.Message} tag="span" />
          )}
          {(fields.BarLink?.value?.href || isEditing) && (
            <ContentSdkLink
              field={fields.BarLink}
              className="underline decoration-2 font-extrabold hover:opacity-80 transition-opacity"
            />
          )}
        </div>
      </div>
    </div>
  );
};

const utilityPillClass =
  'inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-opacity hover:opacity-80';

const utilityPillStyle: React.CSSProperties = {
  borderColor: 'var(--brand-fg, #212529)',
  color: 'var(--brand-fg, #212529)',
  fontFamily: 'var(--brand-body-font, inherit)',
  backgroundColor: 'transparent',
};

/* Comunicare variant — pale utility strip, phone and units as outline pills */
export const ComunicareUtility = ({ fields, params, page }: AnnouncementBarProps): JSX.Element => {
  const { styles, RenderingIdentifier } = params;
  const isEditing = page?.mode?.isEditing;

  if (!fields) return <AnnouncementBarDefaultComponent />;

  return (
    <div className={cn('component announcement-bar', styles)} id={RenderingIdentifier}>
      <div className="w-full" style={{ backgroundColor: 'var(--brand-accent, #d2f4f6)' }}>
        <div className="mx-auto flex max-w-[72rem] items-center justify-end gap-3 px-6 py-2">
          {(fields.Message?.value || isEditing) && (
            <span className={utilityPillClass} style={utilityPillStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6A2 2 0 0 1 22 16.9z" />
              </svg>
              <Text field={fields.Message} tag="span" />
            </span>
          )}
          {(fields.BarLink?.value?.href || isEditing) && (
            <span className={utilityPillClass} style={utilityPillStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <ContentSdkLink field={fields.BarLink} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
