import { prisma } from '@/lib/prisma';

/**
 * Investigación de búsquedas: una vez por día (hora argentina) se lee lo que la
 * gente busca en Google Argentina sobre cripto y finanzas, y se guarda en
 * `ingested_items` (link `kw:AAAA-MM-DD`). Al redactar cada nota, el redactor
 * recibe las búsquedas reales que tienen que ver con el tema, para usar la frase
 * exacta que la gente escribe en el título, el copete y los subtítulos.
 *
 * Fuentes (gratis y sin clave):
 * - Sugerencias de Google (autocompletado) para una lista de temas del nicho:
 *   vienen ordenadas por popularidad.
 * - Tendencias del día de Google Trends en Argentina, filtradas por temas del sitio.
 */

/** Temas semilla del nicho. Cada uno trae ~10 búsquedas reales relacionadas. */
const SEEDS = [
  'bitcoin',
  'precio bitcoin',
  'comprar bitcoin',
  'dolar cripto',
  'usdt',
  'comprar usdt',
  'cripto',
  'criptomonedas',
  'stablecoin',
  'ethereum',
  'solana',
  'xrp',
  'binance',
  'lemon cash',
  'belo',
  'ripio',
  'billetera virtual',
  'cnv cripto',
  'arca cripto',
  'impuesto cripto',
  'etf bitcoin',
  'mineria bitcoin',
  'dolar hoy',
  'bcra',
];

/** Tendencias del día que interesan al sitio. */
const FINANCE = /bitcoin|cripto|btc|usdt|tether|stablecoin|ethereum|binance|d[oó]lar|bcra|\bcnv\b|\barca\b|ganancias|bienes personales|plazo fijo|\bmep\b|riesgo pa[ií]s|inflaci[oó]n|billetera|mercado pago|ual[aá]|lemon|ripio|belo|acciones|merval|bonos/i;

const SUGGEST_URL = 'https://suggestqueries.google.com/complete/search?client=firefox&hl=es-419&gl=ar&q=';
const TRENDS_URL = 'https://trends.google.com/trending/rss?geo=AR';
const PER_SEED = 6;
const TIMEOUT_MS = 8_000;

export type SearchResearch = {
  date: string;
  /** Búsquedas por tema semilla, de la más buscada a la menos. */
  suggestions: Record<string, string[]>;
  /** Tendencias del día en Argentina que tocan temas del sitio. */
  trending: string[];
};

export type SearchResearchResult =
  | { status: 'refreshed'; date: string; phrases: number; trending: string[] }
  | { status: 'already-done'; date: string }
  | { status: 'error'; error: string };

const arDate = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(now);

const marker = (date: string) => `kw:${date}`;

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

async function suggestionsFor(seed: string): Promise<string[]> {
  const response = await fetch(SUGGEST_URL + encodeURIComponent(seed), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = (await response.json()) as [string, string[]];
  return (data[1] ?? []).filter(s => normalize(s) !== normalize(seed)).slice(0, PER_SEED);
}

async function trendingToday(): Promise<string[]> {
  const response = await fetch(TRENDS_URL, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const items = xml.split('<item>').slice(1);
  const out: string[] = [];
  for (const item of items) {
    const title = item.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
    const news = Array.from(item.matchAll(/<ht:news_item_title>([^<]*)<\/ht:news_item_title>/g)).map(m => m[1]);
    if (title && (FINANCE.test(title) || news.some(n => FINANCE.test(n)))) out.push(title);
  }
  return out.slice(0, 10);
}

/** Corre una vez por día. Si ya se hizo hoy, no hace nada. */
export async function refreshSearchResearch(now = new Date()): Promise<SearchResearchResult> {
  const date = arDate(now);
  if (await prisma.ingestedItem.findUnique({ where: { link: marker(date) }, select: { id: true } })) {
    return { status: 'already-done', date };
  }
  try {
    const suggestions: Record<string, string[]> = {};
    // De a 6 pedidos a la vez, para no golpear el servicio.
    for (let i = 0; i < SEEDS.length; i += 6) {
      const chunk = SEEDS.slice(i, i + 6);
      const results = await Promise.allSettled(chunk.map(seed => suggestionsFor(seed)));
      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value.length) suggestions[chunk[index]] = result.value;
      });
    }
    const trending = await trendingToday().catch(() => []);
    const phrases = Object.values(suggestions).flat().length;
    if (!phrases) throw new Error('no llegaron sugerencias');

    const research: SearchResearch = { date, suggestions, trending };
    await prisma.ingestedItem.create({
      data: {
        link: marker(date),
        title: `Búsquedas ${date}`,
        status: 'skipped',
        detail: JSON.stringify(research),
      },
    });
    return { status: 'refreshed', date, phrases, trending };
  } catch (error) {
    return { status: 'error', error: error instanceof Error ? error.message : String(error) };
  }
}

/** La investigación más reciente (de los últimos 7 días). */
export async function latestSearchResearch(): Promise<SearchResearch | null> {
  const row = await prisma.ingestedItem.findFirst({
    where: { link: { startsWith: 'kw:' }, createdAt: { gte: new Date(Date.now() - 7 * 24 * 3600_000) } },
    orderBy: { createdAt: 'desc' },
    select: { detail: true },
  });
  if (!row?.detail) return null;
  try {
    return JSON.parse(row.detail) as SearchResearch;
  } catch {
    return null;
  }
}

const STOPWORDS = new Set(['de', 'la', 'el', 'en', 'y', 'a', 'los', 'las', 'del', 'para', 'con', 'por', 'que', 'un', 'una', 'hoy', 'como', 'cuanto', 'es', 'se', 'al']);

const words = (text: string) =>
  normalize(text)
    .split(/[^a-z0-9]+/)
    .filter(w => w.length > 1 && !STOPWORDS.has(w));

/**
 * Búsquedas reales que tienen que ver con una nota: las del tema semilla que
 * aparece en el texto, más las que comparten al menos dos palabras con él.
 */
export function relevantSearches(research: SearchResearch | null, text: string, max = 12): string[] {
  if (!research) return [];
  const haystack = new Set(words(text));
  const picked: string[] = [];
  for (const [seed, list] of Object.entries(research.suggestions)) {
    const seedWords = words(seed);
    const seedHit = seedWords.length > 0 && seedWords.every(w => haystack.has(w));
    for (const phrase of list) {
      const shared = words(phrase).filter(w => haystack.has(w)).length;
      if ((seedHit && shared >= 1) || shared >= 2) picked.push(phrase);
    }
  }
  return Array.from(new Set(picked)).slice(0, max);
}
