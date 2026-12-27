export interface CmsSnapshot {
  copy: Record<string, string>;
  media: Record<string, { url: string; alt?: string; position?: string }>;
  links: Record<string, string>;
  collections: Record<string, unknown[]>;
  seo: Record<string, { title?: string; description?: string }>;
}

export function emptyCmsSnapshot(): CmsSnapshot {
  return { copy: {}, media: {}, links: {}, collections: {}, seo: {} };
}

// Photo slots with their own upload field in the studio, keyed separately from image paths.
export const photoSlots = ['homeHero', 'contactPhoto'] as const;
export type PhotoSlot = (typeof photoSlots)[number];
export const photoSlotKey = (slot: PhotoSlot) => `slot:${slot}`;

/** Turns the focus point an editor sets in the studio into a CSS object-position. */
export function focusPosition(hotspot: unknown): string | undefined {
  if (!hotspot || typeof hotspot !== 'object') return undefined;
  const { x, y } = hotspot as { x?: unknown; y?: unknown };
  if (typeof x !== 'number' || typeof y !== 'number' || !(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return undefined;
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

export function safeContentUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const url = value.trim();
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url) ? url : fallback;
}

/** Links to other websites open in a new tab; the church's own pages do not. */
export function externalLinkProps(href: string) {
  return /^https?:\/\//i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

export function resolveCollection<T>(published: unknown, fallback: T[]): T[] {
  if (!Array.isArray(published) || published.length === 0 || fallback.length === 0) return fallback;
  const sample = fallback[0];
  if (typeof sample === 'string') {
    const strings = published.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    return strings.length ? strings as T[] : fallback;
  }
  if (!sample || typeof sample !== 'object') return fallback;
  const result = published.flatMap((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
    const raw = item as Record<string, unknown>;
    const record = { ...((fallback.find(entry => typeof entry === 'object' && entry && 'id' in entry && entry.id === raw.id) || fallback[index] || sample) as object) } as Record<string, unknown>;
    for (const [key, value] of Object.entries(raw)) {
      if (key.startsWith('_') || value === undefined || value === null || (typeof value === 'string' && !value.trim())) continue;
      if (typeof record[key] === 'number' && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) continue;
      if (record[key] !== undefined && record[key] !== null && typeof value !== typeof record[key]) continue;
      record[key] = value;
    }
    return [record as T];
  });
  return result.length ? result : fallback;
}
