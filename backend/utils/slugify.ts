/**
 * Slugify utility for generating clean, SEO-friendly URLs
 */
export function slugify(text: string, fallbackId?: string): string {
  if (!text) return fallbackId || `debate-${Date.now()}`;

  const clean = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_]+/g, '-')   // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-')       // Collapse multiple hyphens
    .replace(/^-+|-+$/g, '')   // Trim leading & trailing hyphens
    .slice(0, 90);             // Limit length

  return clean || (fallbackId || `debate-${Date.now()}`);
}
