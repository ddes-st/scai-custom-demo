export type AuthoredField = {
  value?: unknown;
  jsonValue?: { value?: unknown };
};

export type AuthoredFields = Record<string, unknown> | undefined;

export function fieldValue(field?: AuthoredField | unknown): unknown {
  if (field == null) return undefined;
  if (typeof field !== 'object') return field;
  const authored = field as AuthoredField;
  if (authored.value !== undefined) return authored.value;
  if (authored.jsonValue?.value !== undefined) return authored.jsonValue.value;
  return undefined;
}

export function fieldText(field?: AuthoredField | unknown): string {
  const value = fieldValue(field);
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

export function fieldChecked(field?: AuthoredField | unknown): boolean {
  const value = fieldValue(field);
  if (value === true || value === 1) return true;
  const text = fieldText(field).toLowerCase();
  return text === '1' || text === 'true' || text === 'yes';
}

export function fieldImageSrc(field?: AuthoredField | unknown): string {
  const value = fieldValue(field);
  if (!value || typeof value !== 'object') return '';
  const src = (value as { src?: unknown }).src;
  return typeof src === 'string' ? src.trim() : '';
}

export function fieldLinkHref(field?: AuthoredField | unknown): string {
  const value = fieldValue(field);
  if (typeof value === 'string') return value.trim();
  if (!value || typeof value !== 'object') return '';
  const link = value as { href?: unknown; url?: unknown };
  if (typeof link.href === 'string' && link.href.trim()) return link.href.trim();
  if (typeof link.url === 'string' && link.url.trim()) return link.url.trim();
  return '';
}

export function firstText(...values: Array<string | undefined>): string {
  for (const value of values) {
    if (value) return value;
  }
  return '';
}
