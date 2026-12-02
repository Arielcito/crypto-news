/**
 * Datos públicos de CriptoYa: cotizaciones de cripto en pesos en los exchanges
 * argentinos y los distintos tipos de dólar. Lo usan las páginas en vivo
 * (/dolar-cripto, /precio-bitcoin) y el reporte diario.
 */

export interface Quote {
  /** Id de CriptoYa, por ejemplo `belo`. */
  id: string;
  kind: QuoteKind;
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
  tarjeta: number | null;
  cripto: number | null;
}

const TIMEOUT_MS = 15_000;

export type QuoteKind = 'billetera' | 'exchange' | 'p2p';

/** Nombre visible y tipo de cada plataforma de CriptoYa. Las que no estén acá se muestran con su id. */
export const PLATFORMS: Record<string, { name: string; kind: QuoteKind }> = {
  // Billeteras y apps: se compra y vende desde el celular, sin libro de órdenes.
  belo: { name: 'Belo', kind: 'billetera' },
  lemoncash: { name: 'Lemon', kind: 'billetera' },
  ripio: { name: 'Ripio', kind: 'billetera' },
  buenbit: { name: 'Buenbit', kind: 'billetera' },
  fiwind: { name: 'Fiwind', kind: 'billetera' },
  cocoscrypto: { name: 'Cocos Crypto', kind: 'billetera' },
  saldo: { name: 'Saldo', kind: 'billetera' },
  vitawallet: { name: 'Vita Wallet', kind: 'billetera' },
  astropay: { name: 'AstroPay', kind: 'billetera' },
  takenos: { name: 'Takenos', kind: 'billetera' },
  wallbit: { name: 'Wallbit', kind: 'billetera' },
  peanut: { name: 'Peanut', kind: 'billetera' },
  nexo: { name: 'Nexo', kind: 'billetera' },
  universalcoins: { name: 'Universal Coins', kind: 'billetera' },
  tiendacrypto: { name: 'TiendaCrypto', kind: 'billetera' },
  satoshitango: { name: 'SatoshiTango', kind: 'billetera' },
  letsbit: { name: 'Letsbit', kind: 'billetera' },
  arq: { name: 'ARQ', kind: 'billetera' },
  dolarapp: { name: 'ARQ', kind: 'billetera' },
  vibrant: { name: 'Vibrant', kind: 'billetera' },
  airtm: { name: 'Airtm', kind: 'billetera' },
  // Exchanges: libro de órdenes, comisión de trading.
  binance: { name: 'Binance', kind: 'exchange' },
  bybit: { name: 'Bybit', kind: 'exchange' },
  bitso: { name: 'Bitso', kind: 'exchange' },
  bitsoalpha: { name: 'Bitso Alpha', kind: 'exchange' },
  ripioexchange: { name: 'Ripio Trade', kind: 'exchange' },
  cryptomktpro: { name: 'CryptoMKT Pro', kind: 'exchange' },
  cryptomkt: { name: 'CryptoMKT', kind: 'exchange' },
  decrypto: { name: 'Decrypto', kind: 'exchange' },
  mexc: { name: 'MEXC', kind: 'exchange' },
  okex: { name: 'OKX', kind: 'exchange' },
  kucoin: { name: 'KuCoin', kind: 'exchange' },
  // P2P: se opera con otra persona dentro de la plataforma.
  binancep2p: { name: 'Binance P2P', kind: 'p2p' },
  bybitp2p: { name: 'Bybit P2P', kind: 'p2p' },
  okexp2p: { name: 'OKX P2P', kind: 'p2p' },
  bitgetp2p: { name: 'Bitget P2P', kind: 'p2p' },
  mexcp2p: { name: 'MEXC P2P', kind: 'p2p' },
  bingxp2p: { name: 'BingX P2P', kind: 'p2p' },
  kucoinp2p: { name: 'KuCoin P2P', kind: 'p2p' },
  huobip2p: { name: 'HTX P2P', kind: 'p2p' },
  weexp2p: { name: 'WEEX P2P', kind: 'p2p' },
  eldoradop2p: { name: 'El Dorado P2P', kind: 'p2p' },
  lemoncashp2p: { name: 'Lemon P2P', kind: 'p2p' },
  p2pme: { name: 'P2P.me', kind: 'p2p' },
};

/** Compatibilidad: nombre visible por id. */
export const EXCHANGE_NAMES: Record<string, string> = Object.fromEntries(
  Object.entries(PLATFORMS).map(([id, p]) => [id, p.name])
);

export const KIND_LABELS: Record<QuoteKind, string> = {
  billetera: 'Billeteras y apps',
  exchange: 'Exchanges',
  p2p: 'P2P',
};

/** Tipo de una plataforma; las desconocidas con "p2p" en el id son P2P, el resto exchange. */
export function kindOf(id: string): QuoteKind {
  return PLATFORMS[id]?.kind ?? (/p2p$/i.test(id) ? 'p2p' : 'exchange');
}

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
    quotes.push({ id: key, kind: kindOf(key), exchange: PLATFORMS[key]?.name ?? key, buy, sell });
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
    tarjeta: num(at(d, 'tarjeta', 'price')),
    cripto: num(at(d, 'cripto', 'usdt', 'ask') ?? at(d, 'cripto', 'usdt', 'price')),
  };
}

/** Cotización de una cripto contra pesos en los exchanges argentinos, ordenada de más barata a más cara. */
export async function fetchQuotes(coin: 'usdt' | 'btc' | 'usdc' | 'eth', volume: number, revalidateSeconds?: number) {
  return parseQuotes(await getJson(`https://criptoya.com/api/${coin}/ars/${volume}`, revalidateSeconds));
}

/**
 * ARQ (ex DolarApp) no está en CriptoYa: publica su precio del dólar digital
 * (USDC, que en ARQ se llama USDs) en su propia API pública, la misma que usa
 * su calculadora. ask = lo que pagás, bid = lo que recibís.
 */
export async function fetchArqQuote(revalidateSeconds?: number): Promise<Quote | null> {
  try {
    const data = await getJson('https://api.arqfinance.com/v1/tickers?currencies=ARS', revalidateSeconds);
    const row = Array.isArray(data) ? (data as Record<string, unknown>[]).find(r => r.book === 'usdc_ars') : null;
    const buy = num(row?.ask);
    const sell = num(row?.bid);
    if (!buy || !sell) return null;
    return { id: 'arq', kind: 'billetera', exchange: 'ARQ', buy, sell };
  } catch {
    return null;
  }
}

/** Dólar digital USDC: CriptoYa más ARQ, de más barato a más caro para comprar. */
export async function fetchUsdcQuotes(volume: number, revalidateSeconds?: number): Promise<Quote[]> {
  const [quotes, arq] = await Promise.all([
    fetchQuotes('usdc', volume, revalidateSeconds).catch(() => [] as Quote[]),
    fetchArqQuote(revalidateSeconds),
  ]);
  // CriptoYa todavía lista a ARQ con su nombre viejo (dolarapp): con el dato propio de ARQ, se usa ese.
  const merged = arq ? quotes.filter(q => q.id !== 'arq' && q.id !== 'dolarapp') : quotes;
  if (arq) merged.push(arq);
  return merged.sort((a, b) => a.buy - b.buy);
}

export async function fetchDollars(revalidateSeconds?: number): Promise<Dollars> {
  try {
    return parseDollars(await getJson('https://criptoya.com/api/dolar', revalidateSeconds));
  } catch {
    return { oficial: null, blue: null, mep: null, ccl: null, tarjeta: null, cripto: null };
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
