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
