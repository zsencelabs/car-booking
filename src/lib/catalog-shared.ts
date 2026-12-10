/** Cache tag for vehicle classes. Admin edits expire it. */
export const CATALOG_TAG = "catalog";

/**
 * Next's image optimizer won't fetch from private hosts like localhost, so
 * photos served by a local API are shown as-is. Production URLs are optimized.
 */
export function isLocalUrl(src: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//.test(src);
}
