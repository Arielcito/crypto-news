import type { FeedItem } from '@/lib/services/rss';

/**
 * Fuentes oficiales argentinas para la sección nacional: la noticia sale del
 * documento original (norma, comunicado), así el sitio la cuenta antes que los
 * medios que después la reescriben. Ninguna de estas páginas tiene RSS: se lee
 * el listado HTML y se toman los links de cada aviso o noticia.
 *
 * Solo pasan los avisos que tocan temas del sitio (cripto, activos virtuales,
 * billeteras, dólar, cambios). El resto se descarta sin gastar Claude.
 */

export interface NationalSource {
  name: string;
  url: string;
  /** Prefijo de los links de esta fuente: sirve para saber si ya se leyó alguna vez. */
  linkPrefix: string;
  /** Link + texto del ítem dentro del HTML (o JSON) del listado. */
  extract: (html: string) => { link: string; text: string }[];
  /** Cómo se pide el listado, si no alcanza con un GET a `url` (ej.: ARCA usa un POST que devuelve JSON). */
  request?: RequestInit;
  /** Filtro de temas propio, más estricto que el general, para fuentes con mucho ruido. */
  topic?: RegExp;
  /**
   * La primera lectura se detecta con una marca propia y no por `linkPrefix`.
   * Hace falta cuando dos fuentes comparten el formato de links (CNV y UIF están en argentina.gob.ar/noticias/).
   */
  markerOnly?: boolean;
}

/** Marca en `ingested_items` que indica que una fuente ya se leyó al menos una vez. */
export const sourceMarker = (source: NationalSource) => `fuente:${source.name}`;

/** Temas cripto puros: para organismos que publican mucho de otras cosas. */
const CRYPTO_TOPIC = /cripto|activos? virtuales?|\bPSAV\b|stablecoin|bitcoin|billeteras?|tokeniza|blockchain/i;

const TOPIC =
  /cripto|activos? virtuales?|\bPSAV\b|stablecoin|bitcoin|billeteras?|fintech|tokeniza|blockchain|d[oó]lar|cambiari|\bMEP\b|lavado de activos|medios de pago|proveedores? de servicios de pago/i;

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** Busca todos los <a> cuyo href cumple `hrefRe` y devuelve el link absoluto con su texto. */
function anchors(html: string, hrefRe: RegExp, base: string, contextChars = 0) {
  const out: { link: string; text: string }[] = [];
  const seen = new Set<string>();
  const re = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  for (const m of Array.from(html.matchAll(re))) {
    const href = m[1].split('?')[0];
    if (!hrefRe.test(href)) continue;
    const link = href.startsWith('http') ? href : new URL(href, base).toString();
    if (seen.has(link)) continue;
    seen.add(link);
    const before = contextChars ? stripTags(html.slice(Math.max(0, (m.index ?? 0) - contextChars), m.index)) : '';
    out.push({ link, text: `${before} ${stripTags(m[2])}`.trim() });
  }
  return out;
}

export const NATIONAL_SOURCES: NationalSource[] = [
  {
    name: 'Boletín Oficial',
    url: 'https://www.boletinoficial.gob.ar/seccion/primera',
    linkPrefix: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/',
    // El organismo suele estar en el bloque anterior al link: se toma contexto.
    extract: html =>
      anchors(html, /\/detalleAviso\/primera\/\d+\/\d{8}$/, 'https://www.boletinoficial.gob.ar', 400),
  },
  {
    name: 'BCRA',
    url: 'https://www.bcra.gob.ar/noticias/',
    linkPrefix: 'https://www.bcra.gob.ar/noticias/',
    extract: html =>
      anchors(html, /^(https:\/\/www\.bcra\.gob\.ar)?\/noticias\/[a-z0-9-]+\/?$/, 'https://www.bcra.gob.ar'),
  },
  {
    name: 'CNV',
    url: 'https://www.argentina.gob.ar/cnv/noticias',
    linkPrefix: 'https://www.argentina.gob.ar/noticias/',
    extract: html =>
      anchors(html, /^(https:\/\/www\.argentina\.gob\.ar)?\/noticias\/[a-z0-9-]+$/, 'https://www.argentina.gob.ar'),
  },
  {
    // Unidad de Información Financiera: lavado de activos y PSAV. Publica mucho sobre
    // convenios y capacitaciones, por eso solo pasan los temas cripto.
    name: 'UIF',
    url: 'https://www.argentina.gob.ar/uif/noticias',
    linkPrefix: 'https://www.argentina.gob.ar/noticias/',
    markerOnly: true,
    topic: CRYPTO_TOPIC,
    extract: html =>
      anchors(html, /^(https:\/\/www\.argentina\.gob\.ar)?\/noticias\/[a-z0-9-]+$/, 'https://www.argentina.gob.ar'),
  },
  {
    // ARCA (ex AFIP): el listado de noticias se carga con un POST que devuelve JSON.
    name: 'ARCA',
    url: 'https://servicioscf.afip.gob.ar/publico/sitio/contenido/novedad/listado.aspx/ListarNovedades',
    linkPrefix: 'https://servicioscf.afip.gob.ar/publico/sitio/contenido/novedad/ver.aspx?id=',
    request: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: '{}',
    },
    topic: /cripto|activos? virtuales?|billeteras?|bitcoin|stablecoin|d[oó]lares|inocencia fiscal|ahorros/i,
    extract: json => {
      try {
        const data = (JSON.parse(json)?.d?.data ?? []) as { Id?: number; Titulo?: string; Copete?: string }[];
        return data
          .filter(n => typeof n.Id === 'number' && n.Titulo)
          .map(n => ({
            link: `https://servicioscf.afip.gob.ar/publico/sitio/contenido/novedad/ver.aspx?id=${n.Id}`,
            text: `${(n.Copete ?? '').trim()} ${n.Titulo!.trim()}`.trim(),
          }));
      } catch {
        return [];
      }
    },
  },
];

export type NationalItem = FeedItem & { source: string; pubDate: Date; primary: true; linkPrefix: string };

/**
 * Ítems de las fuentes oficiales que tocan temas del sitio. Ninguna trae fecha
 * en el listado: se usa la hora de lectura, y `ingested_items` evita repetir.
 */
export function nationalItems(source: NationalSource, html: string, now: Date): NationalItem[] {
  return source
    .extract(html)
    .filter(item => item.text.length >= 10 && (source.topic ?? TOPIC).test(item.text))
    .map(item => ({
      title: item.text.slice(-200),
      link: item.link,
      pubDate: now,
      description: item.text.slice(0, 500),
      content: null,
      source: source.name,
      primary: true as const,
      linkPrefix: source.linkPrefix,
    }));
}

/** Todos los links del listado (sin filtrar por tema): para la primera lectura de una fuente. */
export function allLinks(source: NationalSource, html: string): { link: string; text: string }[] {
  return source.extract(html);
}
