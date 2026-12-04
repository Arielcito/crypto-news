import { prisma } from '@/lib/prisma';
import { createPost } from '@/lib/services/create-post';
import { PLATFORMS } from '@/lib/criptoya';

/**
 * Cierre semanal del dólar cripto: los viernes a la tarde, cotización del USDT
 * en pesos en los exchanges argentinos y cuánto cambió contra el viernes
 * anterior, con datos públicos de CriptoYa. Antes era diario y se repetía; la
 * cotización del día ya está en vivo en /dolar-cripto. No usa IA.
 */

const DOMAIN = 'bitcoinarg.news';
const STABLECOINS_CATEGORY = 162;
const TITLE_PREFIX = 'Cierre semanal del dólar cripto';
/** Viernes = 5. */
const WEEKDAY_AR = 5;
const USDT_URL = 'https://criptoya.com/api/usdt/ars/100';
const DOLAR_URL = 'https://criptoya.com/api/dolar';
const TIMEOUT_MS = 15_000;
/** Se publica el viernes a partir de esta hora argentina, con la semana cerrada. */
const FROM_HOUR_AR = 18;

interface Quote {
  exchange: string;
  /** Pesos que pagás por 1 USDT, con comisiones. */
  buy: number;
  /** Pesos que recibís por 1 USDT, con comisiones. */
  sell: number;
}

// Nombres visibles: ver PLATFORMS en lib/criptoya.ts.

const pesos = (n: number) =>
  `$${n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n: number) => `${n.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`;

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

function parseQuotes(data: unknown): Quote[] {
  if (!data || typeof data !== 'object') return [];
  const quotes: Quote[] = [];
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const v = value as Record<string, unknown>;
    const buy = Number(v.totalAsk ?? v.ask);
    const sell = Number(v.totalBid ?? v.bid);
    if (!Number.isFinite(buy) || !Number.isFinite(sell) || buy <= 0 || sell <= 0) continue;
    quotes.push({ exchange: PLATFORMS[key]?.name ?? key, buy, sell });
  }
  // Descarta compras o ventas a más de 8% de la mediana: suelen ser errores o mercados sin liquidez.
  const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const midBuy = median(quotes.map(q => q.buy));
  const midSell = median(quotes.map(q => q.sell));
  return quotes.filter(q => Math.abs(q.buy / midBuy - 1) < 0.08 && Math.abs(q.sell / midSell - 1) < 0.08);
}

function parseMep(data: unknown): number | null {
  const mep = (data as { mep?: { al30?: { ci?: { price?: unknown } } } })?.mep?.al30?.ci?.price;
  const value = Number(mep);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function arDateParts(now: Date) {
  const ar = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const day = String(ar.getUTCDate()).padStart(2, '0');
  const month = String(ar.getUTCMonth() + 1).padStart(2, '0');
  const time = `${String(ar.getUTCHours()).padStart(2, '0')}:${String(ar.getUTCMinutes()).padStart(2, '0')}`;
  const startOfDay = new Date(Date.UTC(ar.getUTCFullYear(), ar.getUTCMonth(), ar.getUTCDate(), 3));
  return { day, month, year: ar.getUTCFullYear(), time, hour: ar.getUTCHours(), weekday: ar.getUTCDay(), startOfDay };
}

export type DolarCriptoResult =
  | { status: 'published'; postId: number; exchanges: number }
  | { status: 'skipped'; reason: string };

/** Promedio del USDT que dejó el cierre anterior (sale del copete: "promedio a $1.766,36"). */
async function previousClose(before: Date): Promise<number | null> {
  // El viernes anterior: el cierre semanal o, al principio, el reporte diario de ese día.
  const last = await prisma.post.findFirst({
    where: {
      domain: DOMAIN,
      OR: [{ title: { startsWith: TITLE_PREFIX } }, { title: { startsWith: 'Dólar cripto hoy' } }],
      date: { gte: new Date(before.getTime() - 8 * 24 * 3600_000), lte: new Date(before.getTime() - 6 * 24 * 3600_000) },
    },
    orderBy: { date: 'desc' },
    select: { excerpt: true },
  });
  const match = last?.excerpt?.match(/promedio a \$([\d.]+,\d{2})/);
  return match ? Number(match[1].replace(/\./g, '').replace(',', '.')) : null;
}

/** Publica el cierre del viernes si todavía no existe. Nunca lanza: devuelve el motivo. */
export async function publishDolarCriptoReport(now = new Date()): Promise<DolarCriptoResult> {
  const { day, month, year, time, hour, weekday, startOfDay } = arDateParts(now);
  if (weekday !== WEEKDAY_AR) return { status: 'skipped', reason: 'solo los viernes' };
  if (hour < FROM_HOUR_AR) return { status: 'skipped', reason: 'el viernes desde las 18' };

  const existing = await prisma.post.findFirst({
    where: { domain: DOMAIN, title: { startsWith: TITLE_PREFIX }, date: { gte: startOfDay } },
    select: { id: true },
  });
  if (existing) return { status: 'skipped', reason: 'ya publicado esta semana' };

  const [usdtData, dolarData] = await Promise.all([
    getJson(USDT_URL),
    getJson(DOLAR_URL).catch(() => null),
  ]);
  const quotes = parseQuotes(usdtData);
  if (quotes.length < 4) return { status: 'skipped', reason: `pocos exchanges (${quotes.length})` };

  const byBuy = [...quotes].sort((a, b) => a.buy - b.buy);
  const bySell = [...quotes].sort((a, b) => b.sell - a.sell);
  const cheapest = byBuy[0];
  const priciest = byBuy[byBuy.length - 1];
  const bestSell = bySell[0];
  const avgBuy = quotes.reduce((sum, q) => sum + q.buy, 0) / quotes.length;
  const gap = (priciest.buy / cheapest.buy - 1) * 100;
  const mep = dolarData ? parseMep(dolarData) : null;

  const prev = await previousClose(startOfDay);
  const change = prev ? (avgBuy / prev - 1) * 100 : null;
  const changeText =
    change === null
      ? ''
      : Math.abs(change) < 0.05
        ? ' Quedó prácticamente igual que el viernes pasado.'
        : ` ${change > 0 ? 'Subió' : 'Bajó'} ${pct(Math.abs(change))} contra el cierre del viernes pasado (${pesos(prev!)}).`;

  const title = `${TITLE_PREFIX}: el USDT cerró la semana a ${pesos(avgBuy)} (${day}/${month})`;
  const excerpt = `El USDT cerró la semana con un promedio a ${pesos(avgBuy)} en ${quotes.length} exchanges argentinos${change === null ? '' : `, ${change >= 0 ? '+' : '-'}${pct(Math.abs(change))} en la semana`}`;

  const rows = byBuy
    .map(q => `| ${q.exchange} | ${pesos(q.buy)} | ${pesos(q.sell)} | ${q.buy > q.sell ? pct((q.buy / q.sell - 1) * 100) : '0%'} |`)
    .join('\n');

  const mepParagraph = mep
    ? `El dólar MEP cotiza a ${pesos(mep)}, así que el USDT promedio está ${pct(Math.abs((avgBuy / mep - 1) * 100))} ${avgBuy >= mep ? 'por encima' : 'por debajo'} del MEP.`
    : '';

  const content = `El USDT cerró la semana a un promedio de **${pesos(avgBuy)}** en ${quotes.length} exchanges y billeteras que operan en Argentina.${changeText} El más barato para comprar es **${cheapest.exchange}** (${pesos(cheapest.buy)}) y el que más paga al vender es **${bestSell.exchange}** (${pesos(bestSell.sell)}). Entre el exchange más barato y el más caro hay una diferencia de ${pct(gap)}. ${mepParagraph}

## Cotización del USDT en cada exchange

Precios finales por 1 USDT, con comisiones incluidas, para una operación de 100 USDT. Ordenados de menor a mayor precio de compra.

| Exchange | Comprás a | Vendés a | Diferencia compra/venta |
| --- | --- | --- | --- |
${rows}

## Cómo leer la tabla

- **Comprás a:** lo que pagás en pesos por cada USDT.
- **Vendés a:** lo que recibís en pesos por cada USDT que vendés.
- **Diferencia compra/venta:** cuánto perdés si comprás y vendés en el mismo momento. Cuanto más baja, mejor.

Los precios cambian minuto a minuto y pueden variar según el monto y el medio de pago. Seguí la cotización actualizada en vivo en [Dólar cripto hoy](https://bitcoinarg.news/dolar-cripto) y el precio de bitcoin en [Precio de bitcoin hoy](https://bitcoinarg.news/precio-bitcoin). Antes de operar, verificá si el exchange está registrado como proveedor de servicios de activos virtuales (PSAV) ante la CNV: te explicamos [cómo verificarlo en el registro oficial](https://bitcoinarg.news/guias/exchanges-registrados-cnv).

*Esto no es asesoramiento financiero. Investigá por tu cuenta (DYOR) antes de tomar cualquier decisión.*

*Datos: [CriptoYa](https://criptoya.com), relevados el ${day}/${month}/${year} a las ${time} (hora argentina).*`;

  const { post } = await createPost({
    title,
    content,
    excerpt,
    domain: DOMAIN,
    status: 'publish',
    categories: [STABLECOINS_CATEGORY],
  });
  return { status: 'published', postId: post.id, exchanges: quotes.length };
}
