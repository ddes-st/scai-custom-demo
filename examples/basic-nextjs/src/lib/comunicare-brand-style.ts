import type { CSSProperties } from 'react';
import type { Page } from '@sitecore-content-sdk/nextjs';

/**
 * Comunicare tokens, applied on the layout root when the site is comunicare.
 * They stay off :root so Sodexo, group, and brand-hub keep their own theme.
 * Source: docs/ai/themes/comunicare.theme.yaml
 */
export const COMUNICARE_BRAND_VARS: CSSProperties = {
  ['--brand-primary' as string]: '#413c3c',
  ['--brand-primary-foreground' as string]: '#ffffff',
  ['--brand-secondary' as string]: '#78dfe5',
  ['--brand-secondary-foreground' as string]: '#212529',
  ['--brand-accent' as string]: '#d2f4f6',
  ['--brand-accent-foreground' as string]: '#595959',
  ['--brand-bg' as string]: '#ffffff',
  ['--brand-fg' as string]: '#212529',
  ['--brand-muted' as string]: '#d2f4f6',
  ['--brand-muted-fg' as string]: '#595959',
  ['--brand-muted-foreground' as string]: '#595959',
  ['--brand-header-bg' as string]: '#ffffff',
  ['--brand-header-fg' as string]: '#212529',
  ['--brand-footer-bg' as string]: '#413c3c',
  ['--brand-footer-fg' as string]: '#ffffff',
  ['--brand-border' as string]: '#e6e6e6',
  ['--brand-ring' as string]: '#78dfe5',
  ['--brand-dark' as string]: '#595959',
  ['--brand-dark-foreground' as string]: '#ffffff',
  ['--brand-heading' as string]: '#595959',
  ['--brand-heading-font' as string]: "'Noto Sans', sans-serif",
  ['--brand-body-font' as string]: "'Noto Sans', sans-serif",
  ['--brand-radius' as string]: '26px',
  ['--brand-button-radius' as string]: '100px',
  ['--brand-card-radius' as string]: '26px',
  fontFamily: "'Noto Sans', sans-serif",
  color: '#212529',
  backgroundColor: '#ffffff',
};

export function isComunicareSite(page?: Page): boolean {
  const source = page as
    | {
        siteName?: string;
        layout?: { sitecore?: { context?: { site?: { name?: string } } } };
      }
    | undefined;
  const fromContext = String(source?.layout?.sitecore?.context?.site?.name || '').toLowerCase();
  const fromPage = String(source?.siteName || '').toLowerCase();
  return fromContext === 'comunicare' || fromPage === 'comunicare';
}

export function comunicareBrandVars(): CSSProperties {
  return COMUNICARE_BRAND_VARS;
}
