/**
 * Etiquetas que marcan una nota como publicidad paga. Cualquier nota con una de
 * estas etiquetas (se elige en el panel) sale con el aviso de "Publicidad",
 * sus links externos como rel="sponsored" y fuera del sitemap de Google News.
 */
export const SPONSORED_TAG_SLUGS = ["publicidad", "patrocinado", "contenido-patrocinado", "sponsored"];

export const isSponsoredTag = (slug: string) => SPONSORED_TAG_SLUGS.includes(slug.toLowerCase());

/**
 * Dominios de enlaces de afiliado o pagos. Google pide marcarlos con
 * rel="sponsored", y la política editorial promete etiquetar el contenido
 * patrocinado. Sumar acá cada anunciante nuevo.
 */
const AFFILIATE_HOSTS = ['exnessonelink.com', 'exness.com'];

export function isAffiliateUrl(href: string | undefined): boolean {
  if (!href) return false;
  try {
    const host = new URL(href).hostname.toLowerCase();
    return AFFILIATE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** true si el Markdown de la nota tiene al menos un enlace de afiliado. */
export function hasAffiliateLinks(markdown: string): boolean {
  const urls = markdown.match(/https?:\/\/[^\s)\]"']+/g) ?? [];
  return urls.some(isAffiliateUrl);
}
