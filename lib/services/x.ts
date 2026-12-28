import { prisma } from '@/lib/prisma';
import { escapeHtml, sendTelegramMessage } from '@/lib/services/telegram';
import { buildPostUrl, stripMarkdown, type NotifiablePost } from '@/lib/services/discord';
import { generateXCopy, type XCopy } from '@/lib/services/x-copy';
import { pickStyle, recordStyle } from '@/lib/services/x-experiments';
import { latestXLearning } from '@/lib/services/x-learning';
import { SPONSORED_TAG_SLUGS } from '@/lib/affiliate';

const POSTPROXY_API = 'https://api.postproxy.dev/api';
const API_KEY = process.env.POSTPROXY_API_KEY;
// @BitcoinArgOK conectada en PostProxy. Si se reconecta la cuenta el id puede
// cambiar: GET /api/profiles lo lista.
const X_PROFILE_ID = 'lmUevv';
const SEND_TIMEOUT_MS = 10000;

const TWEET_MAX = 280;
/**
 * Espacio mínimo entre dos publicaciones en X: el algoritmo baja el alcance de
 * las cuentas que publican muchas veces seguidas. Lo que no sale en el momento
 * lo publica después `postPendingToX` (corre en cada carga de noticias).
 */
const MIN_GAP_MS = 90 * 60 * 1000;
/** Notas más viejas que esto ya no se publican en X (dejan de ser noticia). */
const PENDING_WINDOW_MS = 12 * 60 * 60 * 1000;

/**
 * Tweets (post + respuestas del hilo) que PostProxy deja publicar en X en 24 h
 * móviles con su app compartida: medido el 2026-11-13, el 21.º dio "24 hour
 * Twitter quota exceeded". Se sube pidiéndoselo a PostProxy o con claves propias (BYOK).
 */
const X_DAILY_QUOTA = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

interface ProxyPost {
  created_at?: string;
  thread?: unknown[];
  platforms?: { platform?: string; status?: string }[];
}

/**
 * Cuota de X ya gastada: cada post a X no fallido creado en las últimas 24 h
 * cuenta 1 más su hilo. PostProxy reserva al crear (los "pending" ya cuentan) y
 * las respuestas de un post fallido quedan "pending" para siempre, por eso se
 * mira el estado del post y no el de cada respuesta.
 */
export function tweetsInLastDay(posts: ProxyPost[], now: number): number {
  let used = 0;
  for (const post of posts) {
    if (!(now - Date.parse(post.created_at ?? '') < DAY_MS)) continue;
    for (const platform of post.platforms ?? []) {
      if (platform.platform === 'twitter' && platform.status !== 'failed') used += 1 + (post.thread?.length ?? 0);
    }
  }
  return used;
}

/**
 * Avisa por Telegram a los admins cuando PostProxy rechaza la cuenta (pago
 * vencido, clave revocada): sin esto X deja de publicar sin que nadie se entere.
 * Una vez por día como máximo, con una fila marcadora `alerta-x:<fecha AR>`.
 */
async function alertProxyFailure(status: number, detail: string): Promise<void> {
  if (![401, 402, 403].includes(status)) return;
  try {
    const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
    const link = `alerta-x:${date}`;
    if (await prisma.ingestedItem.findUnique({ where: { link }, select: { id: true } })) return;
    await prisma.ingestedItem.create({
      data: { link, title: `Alerta X ${date}`, status: 'error', detail: `${status} ${detail}`.slice(0, 500) },
    });
    const admins = await prisma.user.findMany({
      where: { isActive: true, role: 'ADMIN', telegramChatId: { not: null } },
      select: { telegramChatId: true },
    });
    const text = [
      '⚠️ <b>X dejó de publicar</b>',
      `PostProxy respondió ${status}: ${escapeHtml(detail.slice(0, 300))}`,
      '',
      'Revisá la suscripción y la clave en app.postproxy.dev. Las notas se siguen publicando en la web; las de X quedan en espera.',
    ].join('\n');
    for (const admin of admins) {
      if (admin.telegramChatId) await sendTelegramMessage(admin.telegramChatId, text);
    }
  } catch (error) {
    console.error('[x] no se pudo avisar la falla de PostProxy:', error instanceof Error ? error.message : String(error));
  }
}

/**
 * Último motivo por el que un tweet no salió, para el resumen de la ingesta: los logs [x]
 * solo se ven en Vercel, y desde el 25/12 el resumen decía "no salió" sin saber por qué.
 */
let lastXError = '';

// ponytail: una página de 100 posts de la cuenta (todas las redes) alcanza para
// cubrir 24 h; si algún día se publican más de 100 por día hay que paginar.
async function tweetsUsed(): Promise<number | null> {
  try {
    const response = await fetch(`${POSTPROXY_API}/posts?per_page=100`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      const detail = (await response.text().catch(() => '')).slice(0, 300);
      console.error(
        `[x] PostProxy respondió ${response.status} al leer la cuota (server=${response.headers.get('server')}): ${detail}`,
      );
      lastXError = `cuota: PostProxy ${response.status}`;
      await alertProxyFailure(response.status, detail);
      return null;
    }
    const { data } = (await response.json()) as { data?: ProxyPost[] };
    return tweetsInLastDay(data ?? [], Date.now());
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[x] no se pudo leer la cuota:', message);
    lastXError = `cuota: ${message.slice(0, 80)}`;
    return null;
  }
}

/** Placa con la identidad de Instagram (app/x-card.png): titular de portada + etiqueta. */
export function cardUrl(post: NotifiablePost, copy: XCopy): string {
  const params = new URLSearchParams({ id: String(post.id), t: copy.portada, k: copy.etiqueta });
  return `https://bitcoinarg.news/x-card.png?${params.toString()}`;
}

/**
 * De 0 a 7 (hora argentina) no se publica: a esa hora casi nadie del público
 * está mirando, y los primeros minutos deciden el alcance del tweet. La nota
 * queda pendiente y sale en la primera carga de la mañana.
 */
function quietHours(now = new Date()): boolean {
  const hour = Number(
    now.toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }),
  ) % 24;
  return hour < 7;
}

/**
 * Título y bajada hasta los 280. PostProxy rechaza links en el cuerpo de un post
 * de X (422): se sacan las URLs sueltas de la bajada, el link va en la primera
 * respuesta del hilo, y la portada se sube en el post principal porque sin link
 * X no arma tarjeta.
 */
export function buildTweet(post: NotifiablePost, copy?: XCopy | null) {
  const link = { body: `Nota completa 👉 ${buildPostUrl(post)}` };
  if (copy) {
    return {
      post: { body: copy.tweet },
      profiles: [X_PROFILE_ID],
      media: [cardUrl(post, copy)],
      thread: [...copy.hilo.map((body) => ({ body })), link],
    };
  }
  // Respaldo si la IA no responde: título y bajada.
  const title =
    post.title.length <= TWEET_MAX ? post.title : `${post.title.slice(0, TWEET_MAX - 1)}…`;
  const room = TWEET_MAX - title.length - 2;
  const excerpt =
    room > 20 ? stripMarkdown((post.excerpt || post.content).replace(/https?:\/\/\S+/g, ''), room) : '';

  return {
    post: { body: excerpt ? `${title}\n\n${excerpt}` : title },
    profiles: [X_PROFILE_ID],
    ...(post.featuredMedia ? { media: [post.featuredMedia] } : {}),
    thread: [link],
  };
}

/** true si pasó menos de MIN_GAP_MS desde la última nota publicada en X. */
async function tooSoon(): Promise<boolean> {
  const last = await prisma.post.findFirst({
    where: { xPostedAt: { not: null } },
    orderBy: { xPostedAt: 'desc' },
    select: { xPostedAt: true },
  });
  return Boolean(last?.xPostedAt && Date.now() - last.xPostedAt.getTime() < MIN_GAP_MS);
}

/**
 * Publica el post en X vía PostProxy y marca `xPostedAt`. Mismo contrato que
 * Discord y Telegram: nunca lanza, y si falla el stamp queda en null para
 * reintentar al volver a guardar el post. Los cortes por dominio y status los
 * hace el caller.
 */
/**
 * Las notas se procesan de a varias en paralelo: sin esto dos podían pasar el chequeo de
 * los 90 minutos a la vez y salir con segundos de diferencia (pasó el 21/12). Las
 * publicaciones en X de una misma corrida van de a una, en fila.
 */
let xQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = xQueue.then(task, task);
  xQueue = run.catch(() => undefined);
  return run;
}

export function notifyX(post: NotifiablePost): Promise<boolean> {
  return serialized(() => notifyXNow(post));
}

async function notifyXNow(post: NotifiablePost): Promise<boolean> {
  if (!API_KEY) {
    console.warn('[x] POSTPROXY_API_KEY no configurada — se omite');
    return false;
  }

  if (post.xPostedAt) {
    console.log(`[x] post ${post.id} ya publicado el ${post.xPostedAt.toISOString()}`);
    return false;
  }

  if (quietHours()) {
    console.log(`[x] post ${post.id} queda en espera (madrugada)`);
    return false;
  }

  // Espaciado: si hace poco salió otra, esta queda para postPendingToX.
  if (await tooSoon()) {
    console.log(`[x] post ${post.id} queda en espera (última publicación hace menos de 90 min)`);
    return false;
  }

  // Sin cuota no se manda: PostProxy acepta igual (201) y X lo rechaza después,
  // con lo que la nota quedaba marcada como publicada sin haber salido.
  const estilo = pickStyle((await latestXLearning().catch(() => null))?.porEstilo);
  const copy = await generateXCopy(post, estilo);
  const tweet = buildTweet(post, copy);
  const used = await tweetsUsed();
  if (used === null) return false;
  if (used + 1 + tweet.thread.length > X_DAILY_QUOTA) {
    lastXError = `cuota llena ${used}/${X_DAILY_QUOTA}`;
    console.warn(`[x] cuota de X llena (${used}/${X_DAILY_QUOTA} tweets en 24 h) — se omite el post ${post.id}`);
    return false;
  }

  // ponytail: PostProxy publica async y el 201 llega con la red en "pending"; si X
  // rechaza después, acá no se ve. Se revisa en el panel de PostProxy.
  try {
    const response = await fetch(`${POSTPROXY_API}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify(tweet),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error(`[x] PostProxy respondió ${response.status}: ${detail.slice(0, 200)}`);
      lastXError = `envío: PostProxy ${response.status}`;
      await alertProxyFailure(response.status, detail);
      return false;
    }
    if (copy && estilo) {
      const created = (await response.json().catch(() => null)) as { id?: string } | null;
      await recordStyle(post.id, estilo.id, copy.tweet, created?.id ?? null);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[x] fallo al enviar:', message);
    lastXError = `envío: ${message.slice(0, 80)}`;
    return false;
  }

  try {
    await prisma.post.update({ where: { id: post.id }, data: { xPostedAt: new Date() } });
    console.log(`[x] post ${post.id} publicado${estilo && copy ? ` (estilo ${estilo.id})` : ''}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[x] no se pudo marcar xPostedAt en el post ${post.id}:`, message);
  }

  return true;
}

/**
 * Publica en X la nota pendiente más fuerte (sin xPostedAt, de las últimas
 * 12 h), respetando el espaciado y la cuota. Corre en cada carga de noticias.
 * Las notas pagas (etiqueta Publicidad) no salen en X.
 */
export function postPendingToX(): Promise<{ postId: number | null; result: string }> {
  return serialized(postPendingToXNow);
}

async function postPendingToXNow(): Promise<{ postId: number | null; result: string }> {
  if (!API_KEY) return { postId: null, result: 'sin clave de PostProxy' };
  if (quietHours()) return { postId: null, result: 'espera (madrugada)' };
  if (await tooSoon()) return { postId: null, result: 'espera (menos de 90 min de la última)' };
  // De lo pendiente sale lo más fuerte, no lo último: la relevancia que puso la
  // carga de noticias (calibrada con lo que más rinde en Instagram) decide.
  const candidates = await prisma.post.findMany({
    where: {
      domain: 'bitcoinarg.news',
      status: 'publish',
      isActive: true,
      xPostedAt: null,
      date: { gte: new Date(Date.now() - PENDING_WINDOW_MS) },
      tags: { none: { slug: { in: SPONSORED_TAG_SLUGS } } },
    },
    orderBy: { date: 'desc' },
    include: { categories: true },
    take: 20,
  });
  if (!candidates.length) return { postId: null, result: 'nada pendiente' };
  const scores = await prisma.ingestedItem.findMany({
    where: { postId: { in: candidates.map((c) => c.id) }, relevancia: { not: null } },
    select: { postId: true, relevancia: true },
  });
  const score = new Map(scores.map((row) => [row.postId, row.relevancia ?? 0]));
  // Notas cargadas a mano (sin relevancia) cuentan como fuertes: alguien las eligió.
  const pending = [...candidates].sort((a, b) => (score.get(b.id) ?? 80) - (score.get(a.id) ?? 80))[0];
  // Altcoins de nicho y datos sin movimiento rinden poco y diluyen la cuenta: no salen.
  if ((score.get(pending.id) ?? 80) < 50) return { postId: null, result: 'nada fuerte pendiente' };
  lastXError = '';
  const ok = await notifyXNow(pending);
  return { postId: pending.id, result: ok ? 'publicada' : `no salió (${lastXError || 'ver logs [x]'})` };
}
