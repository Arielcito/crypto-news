/**
 * Loader de imágenes para next/image. El optimizador de Vercel Hobby se quedó sin
 * cuota (402) y sharp rompe el build con Next 14.0.4, así que las imágenes se
 * servían tal cual: PageSpeed medía 5,7 MB de más en la portada.
 *
 * wsrv.nl es un proxy de imágenes público y gratuito (con caché en Cloudflare):
 * redimensiona al ancho que pide el navegador y entrega WebP.
 * Solo pasan por el proxy las imágenes del almacenamiento propio (Vercel Blob y
 * Google Cloud Storage): wsrv.nl bloquea algunos hosts (por ejemplo postimg.cc,
 * que respondía 400 y dejaba la imagen rota). El resto, los archivos locales y los
 * SVG se sirven tal cual.
 */
const PROXIED_HOSTS = /(^|\.)(public\.blob\.vercel-storage\.com|storage\.googleapis\.com)$/i;

export default function wsrvLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  let host = '';
  try {
    host = new URL(src).hostname;
  } catch {
    return src;
  }
  if (!PROXIED_HOSTS.test(host) || /\.svg(\?|$)/i.test(src)) {
    return src;
  }
  const params = new URLSearchParams({
    url: src,
    w: String(width),
    q: String(quality ?? 75),
    output: 'webp',
  });
  // `we`: sin agrandar imágenes más chicas que el ancho pedido.
  return `https://wsrv.nl/?${params.toString()}&we`;
}
