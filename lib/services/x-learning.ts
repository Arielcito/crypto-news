import { prisma } from '@/lib/prisma';
import { recordedStyles } from '@/lib/services/x-experiments';

/**
 * Aprendizaje de X con datos reales: una vez por día lee de PostProxy los
 * tweets de @BitcoinArgOK de los últimos 30 días y sus métricas (impresiones,
 * me gusta, respuestas, reposts), y guarda un resumen en `ingested_items`
 * (`x-aprendizaje:<fecha AR>`). `x-copy` lo usa para escribir cada tweet nuevo
 * a partir de lo que mejor y peor rindió, así cada semana escribe mejor.
 */

const POSTPROXY_API = 'https://api.postproxy.dev/api';
const API_KEY = process.env.POSTPROXY_API_KEY;
const WINDOW_DAYS = 30;
const TIMEOUT_MS = 15_000;
const MARKER = 'x-aprendizaje:';
/** Subir al cambiar el cálculo, para rehacer el resumen del día. */
const VERSION = 'v3';
const TZ = 'America/Argentina/Buenos_Aires';

interface ProxyListPost {
  id?: string;
  body?: string;
  created_at?: string;
  thread?: unknown[];
  platforms?: { platform?: string; status?: string; permalink?: string | null }[];
}

type StatsRecord = { stats?: Record<string, number>; recorded_at?: string };
type StatsResponse = {
  data?: Record<string, { platforms?: { platform?: string; records?: StatsRecord[] }[] }>;
};

export interface TweetDato {
  texto: string;
  fecha: string;
  hora: number;
  impresiones: number;
  meGusta: number;
  respuestas: number;
  reposts: number;
  /** Interacciones cada 100 impresiones. */
  tasa: number;
  pregunta: boolean;
  hilo: boolean;
  link: string | null;
  /** Estilo experimental con que salió (null: antes de los experimentos). */
  estilo: string | null;
  id?: string;
}

export interface XAprendizaje {
  fecha: string;
  tweets: number;
  impresionesPromedio: number;
  mejores: TweetDato[];
  peores: TweetDato[];
  /** Impresiones promedio por franja horaria argentina. */
  porFranja: Record<string, { tweets: number; impresiones: number }>;
  conPregunta: { tweets: number; impresiones: number; respuestas: number };
  sinPregunta: { tweets: number; impresiones: number; respuestas: number };
  conHilo: { tweets: number; impresiones: number };
  sinHilo: { tweets: number; impresiones: number };
  /** Rendimiento por estilo experimental (content/x-estilos.json). */
  porEstilo: Record<string, { tweets: number; impresiones: number; respuestas: number; puntaje: number }>;
}

const arDate = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: TZ });
const arHour = (d: Date) => Number(d.toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: TZ })) % 24;

function franja(hour: number): string {
  if (hour < 7) return 'madrugada (0-7)';
  if (hour < 12) return 'mañana (7-12)';
  if (hour < 16) return 'mediodía (12-16)';
  if (hour < 20) return 'tarde (16-20)';
  return 'noche (20-24)';
}

async function proxyGet<T>(path: string): Promise<T | null> {
  const response = await fetch(`${POSTPROXY_API}${path}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    console.error(`[x-aprendizaje] PostProxy ${path.split('?')[0]} respondió ${response.status}`);
    return null;
  }
  return (await response.json()) as T;
}

const avg = (values: number[]) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0);

/** Arma el resumen a partir de los tweets con métricas. Exportada para probarla. */
export function summarize(datos: TweetDato[], fecha: string): XAprendizaje {
  // Puntaje: impresiones más las interacciones que más pesan en X (respuestas y reposts).
  const score = (t: TweetDato) => t.impresiones + 25 * t.respuestas + 15 * t.reposts + 5 * t.meGusta;
  const ranked = [...datos].sort((a, b) => score(b) - score(a));
  const porEstilo: XAprendizaje['porEstilo'] = {};
  for (const t of datos) {
    // Solo tweets con al menos 20 h: los recién salidos todavía no juntaron vistas y sesgarían la comparación.
    if (!t.estilo || Date.now() - Date.parse(t.fecha) < 20 * 3600_000) continue;
    const e = (porEstilo[t.estilo] ??= { tweets: 0, impresiones: 0, respuestas: 0, puntaje: 0 });
    const n = e.tweets;
    e.impresiones = Math.round((e.impresiones * n + t.impresiones) / (n + 1));
    e.respuestas = Math.round(((e.respuestas * n + t.respuestas) / (n + 1)) * 100) / 100;
    e.puntaje = Math.round((e.puntaje * n + score(t)) / (n + 1));
    e.tweets = n + 1;
  }
  const porFranja: XAprendizaje['porFranja'] = {};
  for (const t of datos) {
    const key = franja(t.hora);
    const slot = (porFranja[key] ??= { tweets: 0, impresiones: 0 });
    slot.impresiones = Math.round((slot.impresiones * slot.tweets + t.impresiones) / (slot.tweets + 1));
    slot.tweets++;
  }
  const group = (list: TweetDato[]) => ({
    tweets: list.length,
    impresiones: avg(list.map((t) => t.impresiones)),
    respuestas: avg(list.map((t) => t.respuestas * 100)) / 100,
  });
  return {
    fecha,
    tweets: datos.length,
    impresionesPromedio: avg(datos.map((t) => t.impresiones)),
    mejores: ranked.slice(0, 5),
    peores: ranked.length > 8 ? ranked.slice(-3) : [],
    porFranja,
    conPregunta: group(datos.filter((t) => t.pregunta)),
    sinPregunta: group(datos.filter((t) => !t.pregunta)),
    conHilo: (({ tweets, impresiones }) => ({ tweets, impresiones }))(group(datos.filter((t) => t.hilo))),
    sinHilo: (({ tweets, impresiones }) => ({ tweets, impresiones }))(group(datos.filter((t) => !t.hilo))),
    porEstilo,
  };
}

/** Una vez por día AR: baja métricas de PostProxy y guarda el resumen. Nunca lanza. */
export async function refreshXLearning(): Promise<{ status: string; tweets?: number }> {
  if (!API_KEY) return { status: 'sin clave de PostProxy' };
  const fecha = arDate();
  try {
    if (await prisma.ingestedItem.findUnique({ where: { link: `${MARKER}${fecha}:${VERSION}` }, select: { id: true } })) {
      return { status: 'already-done' };
    }
    const list = await proxyGet<{ data?: ProxyListPost[] }>('/posts?per_page=100');
    if (!list) return { status: 'error al listar' };
    const since = Date.now() - WINDOW_DAYS * 24 * 3600_000;
    const posts = (list.data ?? []).filter(
      (p) =>
        p.id &&
        Date.parse(p.created_at ?? '') >= since &&
        p.platforms?.some((x) => x.platform === 'twitter' && x.status === 'published'),
    );
    if (!posts.length) return { status: 'sin tweets' };

    const latest = new Map<string, Record<string, number>>();
    for (let i = 0; i < posts.length; i += 50) {
      const ids = posts.slice(i, i + 50).map((p) => p.id).join(',');
      const stats = await proxyGet<StatsResponse>(`/posts/stats?post_ids=${encodeURIComponent(ids)}&profiles=twitter`);
      for (const [id, entry] of Object.entries(stats?.data ?? {})) {
        const records = (entry.platforms ?? [])
          .filter((p) => p.platform === 'twitter')
          .flatMap((p) => p.records ?? [])
          .sort((a, b) => Date.parse(b.recorded_at ?? '') - Date.parse(a.recorded_at ?? ''));
        if (records[0]?.stats) latest.set(id, records[0].stats);
      }
    }

    const styles = await recordedStyles().catch(() => []);
    const styleFor = (p: ProxyListPost, body: string) =>
      styles.find((s) => (s.proxyId && s.proxyId === p.id) || (s.inicio && body.startsWith(s.inicio)))?.estilo ?? null;
    const datos: TweetDato[] = [];
    for (const p of posts) {
      const s = latest.get(p.id!);
      if (!s) continue;
      const created = new Date(p.created_at!);
      const impresiones = Number(s.impressions ?? 0);
      const meGusta = Number(s.likes ?? 0);
      // X cuenta como respuestas las del propio hilo (el link y los tweets extra): se descuentan.
      const respuestas = Math.max(0, Number(s.replies ?? s.comments ?? 0) - (p.thread?.length ?? 0));
      const reposts = Number(s.reposts ?? s.retweets ?? 0) + Number(s.quotes ?? 0);
      const body = (p.body ?? '').trim();
      datos.push({
        texto: body.slice(0, 280),
        fecha: created.toISOString(),
        hora: arHour(created),
        impresiones,
        meGusta,
        respuestas,
        reposts,
        tasa: impresiones ? Math.round(((meGusta + respuestas + reposts) / impresiones) * 1000) / 10 : 0,
        pregunta: body.includes('?'),
        hilo: (p.thread?.length ?? 0) > 1,
        link: p.platforms?.find((x) => x.platform === 'twitter')?.permalink ?? null,
        estilo: styleFor(p, body),
      });
    }
    if (!datos.length) return { status: 'sin métricas todavía' };

    const resumen = summarize(datos, fecha);
    await prisma.ingestedItem.create({
      data: { link: `${MARKER}${fecha}:${VERSION}`, title: `Aprendizaje X ${fecha}`, status: 'skipped', detail: JSON.stringify(resumen) },
    });
    return { status: 'done', tweets: datos.length };
  } catch (error) {
    console.error('[x-aprendizaje]', error instanceof Error ? error.message : String(error));
    return { status: 'error' };
  }
}

export async function latestXLearning(): Promise<XAprendizaje | null> {
  const row = await prisma.ingestedItem.findFirst({
    where: { link: { startsWith: MARKER } },
    orderBy: { createdAt: 'desc' },
    select: { detail: true },
  });
  try {
    return row?.detail ? (JSON.parse(row.detail) as XAprendizaje) : null;
  } catch {
    return null;
  }
}

/** Bloque para el prompt de x-copy: lo que funcionó y lo que no, con números reales. */
export function learningBlock(data: XAprendizaje | null): string {
  if (!data || data.tweets < 3) return '';
  const line = (t: TweetDato) =>
    `- ${t.impresiones} impresiones, ${t.respuestas} respuestas, ${t.reposts} reposts, ${t.meGusta} me gusta: "${t.texto.replace(/\s+/g, ' ').slice(0, 220)}"`;
  const parts = [
    `Datos reales de @BitcoinArgOK (últimos 30 días, ${data.tweets} tweets, promedio ${data.impresionesPromedio} impresiones). Usalos para escribir mejor: imitá lo que hizo que rindan los mejores (tema, primera línea, tono, si cerraban con pregunta) y evitá lo de los peores. No copies textos.`,
    'Los que mejor rindieron:',
    ...data.mejores.map(line),
  ];
  if (data.peores.length) parts.push('Los que peor rindieron:', ...data.peores.map(line));
  if (data.conPregunta.tweets >= 3 && data.sinPregunta.tweets >= 3) {
    parts.push(
      `Con pregunta al lector: ${data.conPregunta.impresiones} impresiones y ${data.conPregunta.respuestas} respuestas promedio; sin pregunta: ${data.sinPregunta.impresiones} y ${data.sinPregunta.respuestas}.`,
    );
  }
  const estilos = Object.entries(data.porEstilo ?? {}).filter(([, e]) => e.tweets >= 3);
  if (estilos.length) {
    parts.push(
      'Rendimiento por estilo (experimento en curso): ' +
        estilos.map(([id, e]) => `${id}: ${e.tweets} tweets, ${e.impresiones} impresiones, ${e.respuestas} respuestas promedio`).join('; ') +
        '.',
    );
  }
  return parts.join('\n');
}
