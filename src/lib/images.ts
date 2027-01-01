/**
 * On-page version of the site's generic hotel image: a 2 KB WebP instead of the
 * 16 KB PNG. Share previews and structured data keep the PNG (wider support).
 */
export function displayImage(imageUrl: string): string {
  return imageUrl.endsWith('/og-image.png') ? '/hotel-image.webp' : imageUrl
}
