/**
 * Datos públicos de CriptoYa: cotizaciones de cripto en pesos en los exchanges
 * argentinos y los distintos tipos de dólar. Lo usan las páginas en vivo
 * (/dolar-cripto, /precio-bitcoin) y el reporte diario.
 */

export interface Quote {
  /** Id de CriptoYa, por ejemplo `belo`. */
  id: string;
  exchange: string;
  /** Pesos que pagás por 1 unidad, con comisiones. */
  buy: number;
  /** Pesos que recibís por 1 unidad, con comisiones. */
  sell: number;
}

export interface Dollars {
  oficial: number | null;
  blue: number | null;
  mep: number | null;
  ccl: number | null;
  cripto: number | null;
}

const TIMEOUT_MS = 15_000;

export const EXCHANGE_NAMES: Record<string, string> = {
  belo: 'Belo',
  lemoncash: 'Lemon',
  ripio: 'Ripio',
  ripioexchange: 'Ripio Trade',
  buenbit: 'Buenbit',
  binancep2p: 'Binance P2P',
  binance: 'Binance',
  bybitp2p: 'Bybit P2P',
  bybit: 'Bybit',
  fiwind: 'Fiwind',
  satoshitango: 'SatoshiTango',
  letsbit: 'Letsbit',
  decrypto: 'Decrypto',
  tiendacrypto: 'TiendaCrypto',
  cocoscrypto: 'Cocos Crypto',
  bitsoalpha: 'Bitso Alpha',
  bitso: 'Bitso',
  cryptomktpro: 'CryptoMKT',
  universalcoins: 'Universal Coins',
  vibrant: 'Vibrant',
  okexp2p: 'OKX P2P',
  eluter: 'Eluter',
  pluscrypto: 'Plus Crypto',
  wallbit: 'Wallbit',
  saldo: 'Saldo',
};

export const pesos = (n: number, decimals = 2) =>
  `$${n.toLocaleString('es-AR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
export const pct = (n: number) => `${n.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`;

async function getJson(url: string, revalidateSeconds?: number): Promise<unknown> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(revalidateSeconds ? { next: { revalidate: revalidateSeconds } } : { cache: 'no-store' as const }),
  });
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
    quotes.push({ id: key, exchange: EXCHANGE_NAMES[key] ?? key, buy, sell });
  }
  if (quotes.length === 0) return quotes;
  // Descarta compras o ventas a más de 8% de la mediana: suelen ser errores del origen
  // o mercados sin liquidez (por ejemplo, una venta 20% abajo del resto).
  const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const midBuy = median(quotes.map(q => q.buy));
  const midSell = median(quotes.map(q => q.sell));
  return quotes
    .filter(q => Math.abs(q.buy / midBuy - 1) < 0.08 && Math.abs(q.sell / midSell - 1) < 0.08)
    .sort((a, b) => a.buy - b.buy);
}

const num = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Lee `obj.a.b.c` sin romper si falta algún nivel. */
function at(obj: unknown, ...path: string[]): unknown {
  let current: unknown = obj;
  for (const key of path) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function parseDollars(d: unknown): Dollars {
  return {
    oficial: num(at(d, 'oficial', 'price')),
    blue: num(at(d, 'blue', 'ask') ?? at(d, 'blue', 'price')),
    mep: num(at(d, 'mep', 'al30', 'ci', 'price') ?? at(d, 'mep', 'al30', '24hs', 'price')),
    ccl: num(at(d, 'ccl', 'al30', 'ci', 'price') ?? at(d, 'ccl', 'al30', '24hs', 'price')),
    cripto: num(at(d, 'cripto', 'usdt', 'ask') ?? at(d, 'cripto', 'usdt', 'price')),
  };
}

/** Cotización de una cripto contra pesos en los exchanges argentinos, ordenada de más barata a más cara. */
export async function fetchQuotes(coin: 'usdt' | 'btc' | 'usdc' | 'eth', volume: number, revalidateSeconds?: number) {
  return parseQuotes(await getJson(`https://criptoya.com/api/${coin}/ars/${volume}`, revalidateSeconds));
}

export async function fetchDollars(revalidateSeconds?: number): Promise<Dollars> {
  try {
    return parseDollars(await getJson('https://criptoya.com/api/dolar', revalidateSeconds));
  } catch {
    return { oficial: null, blue: null, mep: null, ccl: null, cripto: null };
  }
}

export function summarize(quotes: Quote[]) {
  const avgBuy = quotes.reduce((sum, q) => sum + q.buy, 0) / quotes.length;
  const avgSell = quotes.reduce((sum, q) => sum + q.sell, 0) / quotes.length;
  const cheapest = quotes[0];
  const bestSell = [...quotes].sort((a, b) => b.sell - a.sell)[0];
  const gap = (quotes[quotes.length - 1].buy / cheapest.buy - 1) * 100;
  return { avgBuy, avgSell, cheapest, bestSell, gap };
}

/** Hora argentina en formato 14:05. */
export function arTime(date = new Date()) {
  const ar = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  return `${String(ar.getUTCHours()).padStart(2, '0')}:${String(ar.getUTCMinutes()).padStart(2, '0')}`;
}

export function arDate(date = new Date()) {
  const ar = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  return `${String(ar.getUTCDate()).padStart(2, '0')}/${String(ar.getUTCMonth() + 1).padStart(2, '0')}/${ar.getUTCFullYear()}`;
}
