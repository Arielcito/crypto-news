import { withAiDisclosure } from '@/lib/ai-disclosure';
import { postPendingToX } from '@/lib/services/x';
import { refreshXLearning } from '@/lib/services/x-learning';
import { escapeHtml, sendTelegramMessage } from '@/lib/services/telegram';
import { importFrancoPosts, type FrancoImportResult } from '@/lib/services/franco-posts';
/**
 * Ingesta de noticias de bitcoinarg.news. Reemplaza a Make (RSS → planilla →
 * publicador): la dispara cada hora `.github/workflows/ingest-news.yml` contra
 * `/api/cron/ingest-news`.
 *
 * Por cada nota nueva de los feeds (y del sitemap de DiarioBitcoin): se reclama
 * en `ingested_items`, Claude la reescribe, le pone relevancia y marca si ya está
 * publicada, y si pasa el corte se publica con `createPost` (portada de Gemini y
 * avisos a Discord, Telegram y X).
 */
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import {
  fixIngestedAuthors,
  type FixIngestedAuthorsResult,
} from '@/lib/services/fix-ingested-authors';
import { prisma } from '@/lib/prisma';
import {
  publishPaidPosts,
  sponsoredReason,
  unpublishSponsoredPosts,
  type PaidPublishResult,
  type SponsoredSweepResult,
} from '@/lib/services/sponsored';
import { NATIONAL_SOURCES, allLinks, nationalItems, sourceMarker } from '@/lib/services/national-sources';
import { publishDolarCriptoReport, type DolarCriptoResult } from '@/lib/services/dolar-cripto-report';
import {
  latestSearchResearch,
  refreshSearchResearch,
  relevantSearches,
  type SearchResearch,
  type SearchResearchResult,
} from '@/lib/services/search-research';
import { latestSeoReport, type SeoReport } from '@/lib/services/seo-agent';
import { createPost } from '@/lib/services/create-post';
import { recategorizeBatch, type RecategorizeResult } from '@/lib/services/recategorize';
import { FeedItem, articleText, parseFeed, parseNewsSitemap } from '@/lib/services/rss';

const DOMAIN = 'bitcoinarg.news';
/**
 * Secciones cripto de DiarioBitcoin. El resto (análisis de precio automáticos, IA,
 * política de EE.UU., ciencia) son ~300 notas por día que no van al sitio.
 */
const DIARIOBITCOIN_SECTIONS =
  /^https:\/\/www\.diariobitcoin\.com\/(criptomonedas|exchanges|blockchain|mineria|stablecoin|mercados|regulacion)\//;
/**
 * `summaryOnly`: el feed trae solo un resumen y el medio puede bloquear la lectura
 * de la nota. Si no se puede leer, se escribe desde el resumen y Claude busca la
 * nota original y otras coberturas con la búsqueda web.
 */
const FEEDS: { name: string; url: string; parse: (xml: string) => FeedItem[]; summaryOnly?: boolean }[] = [
  { name: 'CriptoNoticias', url: 'https://www.criptonoticias.com/feed/', parse: parseFeed },
  { name: 'BeInCrypto', url: 'https://es.beincrypto.com/feed/', parse: parseFeed },
  // Su robots.txt prohíbe /feed/ pero publica este sitemap, y las notas se pueden leer.
  {
    name: 'DiarioBitcoin',
    url: 'https://www.diariobitcoin.com/sitemap-news.xml',
    parse: xml => parseNewsSitemap(xml).filter(item => DIARIOBITCOIN_SECTIONS.test(item.link)),
  },
  // Medios en inglés: ahí nacen las noticias globales que los medios en español
  // traducen después. Leerlos directo permite publicar en español antes que ellos.
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', parse: parseFeed, summaryOnly: true },
  { name: 'The Block', url: 'https://www.theblock.co/rss.xml', parse: parseFeed, summaryOnly: true },
  { name: 'Decrypt', url: 'https://decrypt.co/feed', parse: parseFeed, summaryOnly: true },
];
/** UA honesto: si un medio no nos deja leer, queda anotado y se respeta. */
const USER_AGENT = 'bitcoinarg.news-ingest/1.0 (+https://www.bitcoinarg.news)';
const FETCH_TIMEOUT_MS = 15_000;
const MAX_AGE_MS = 48 * 60 * 60 * 1000;
/**
 * Las noticias de medios entran solo si tienen menos de 24 h: una nota de hace dos días ya
 * la contó todo el mundo y no rinde. Las fuentes oficiales argentinas (más lentas y sin
 * competencia) conservan las 48 h de MAX_AGE_MS.
 */
const MAX_AGE_MEDIA_MS = 24 * 60 * 60 * 1000;
/**
 * Con 60 salían 2 o 3 notas por día y X se quedaba sin qué publicar. Ahora entra
 * desde 50; las de 50 a 59 se publican con noindex (LOW_VALUE_RELEVANCIA = 60 en
 * low-value-posts), así suman a la portada y a X sin contar para Google.
 */
const MIN_RELEVANCIA = 50;
/**
 * Pasado esto no se arranca otra nota. Una nota tarda hasta ~160 s (Claude 100
 * + portada 45 + avisos) y la función corta a los 300.
 */
const START_BUDGET_MS = 60_000;
/**
 * Notas que se procesan en paralelo dentro de una corrida. Con 3 se evaluaban ~8
 * por corrida, quedaban 100-200 pendientes y salían 0-1 notas por corrida; con 4
 * entra un lote más grande en el mismo tiempo (el lote corre en paralelo).
 */
const CONCURRENCY = 4;
/** Con búsqueda web una nota tarda más: se deja margen dentro de los 300 s de la función. */
const CLAUDE_TIMEOUT_MS = 150_000;
/** Búsquedas web por nota: fuente primaria, otra cobertura y el dato argentino. */
const WEB_SEARCH_MAX_USES = 4;
/**
 * Tope de notas automáticas por día (hora argentina). Menos volumen y más
 * relevancia es lo que saca al sitio del patrón de contenido a escala.
 */
const DAILY_CAP = 7;
/**
 * Pasado el tope, las fuentes oficiales argentinas (BCRA, CNV, UIF, ARCA, Boletín
 * Oficial) igual entran hasta este número: son las primicias que más rinden y son pocas.
 */
const DAILY_CAP_OFFICIAL = 8;
/** Menos que esto es un copete, no una nota: Claude tendría que inventar. */
const MIN_TEXT_CHARS = 600;
const MAX_TEXT_CHARS = 9000;
const MODEL = 'claude-sonnet-5-5';
/**
 * Por defecto la ingesta deja BORRADORES para que alguien los revise, edite y
 * publique desde el admin (al publicar salen los avisos a redes). Publicar solo,
 * cada hora y sin revisión es el patrón que Google trata como contenido a escala.
 * Desde el 2/12/2026 14:30 AR (o `INGEST_AUTOPUBLISH_FROM`) publica sola, a pedido del
 * dueño del sitio, porque la nota
 * pasa el control de calidad de abajo (aporte propio con links) y hay tope diario.
 * `INGEST_AUTOPUBLISH=true|false` fuerza un modo (variable de entorno en Vercel).
 */
const AUTOPUBLISH_FROM = Date.parse(process.env.INGEST_AUTOPUBLISH_FROM ?? '2026-12-02T17:30:00Z');
const autopublish = () =>
  process.env.INGEST_AUTOPUBLISH === 'true' ||
  (process.env.INGEST_AUTOPUBLISH !== 'false' && Date.now() >= AUTOPUBLISH_FROM);
/** Aviso al pie: Google pide decir cómo se usó la automatización. */
const CATEGORIES: Record<number, string> = {
  176: 'Adopción',
  174: 'Regulación',
  162: 'Stablecoins',
  163: 'Hackeo',
  173: 'Bitcoin',
  175: 'Mercados',
  80: 'Tokenización',
  177: 'Geopolítica',
};
const FALLBACK_CATEGORY = 173;

const SYSTEM = `Sos el editor de bitcoinarg.news, el medio de Bitcoin Argentina (@bitcoin_argentina en Instagram). Recibís una noticia de una fuente externa y escribís una nota propia que tiene que aportar más que la original.

Paso 1, investigar (usá la herramienta de búsqueda web, 2 a 4 búsquedas):
- Buscá la fuente primaria del hecho: comunicado oficial, norma publicada (CNV, BCRA, Boletín Oficial, SEC), blog o cuenta oficial verificada de la empresa o la persona.
- Buscá 1 o 2 coberturas más del mismo hecho en medios reconocidos para cruzar datos.
- Si la noticia toca a Argentina, buscá el dato local: cotización en pesos, si una empresa está registrada como PSAV en la CNV, la norma argentina relacionada.
- Priorizá sitios oficiales y medios reconocidos. Nunca uses como fuente cuentas anónimas, foros ni rumores.
- Si dos fuentes se contradicen en un dato, contá las dos versiones con su fuente o dejá el dato afuera.

Paso 2, escribir con la voz de Bitcoin Argentina:
- Español rioplatense neutro e informativo, como los textos de @bitcoin_argentina: oraciones claras, datos concretos (cifras, porcentajes, fechas, montos en dólares y en pesos) y cero relleno.
- Arrancá con el hecho y su dato más fuerte en la primera oración. Nada de introducciones del tipo "En un mundo cada vez más...".
- Contexto en pocas palabras: qué significa el dato comparado con antes (récord anterior, mes pasado, otras veces que pasó).
- Si una fuente es informal o no está confirmada, decilo ("según cinco ejecutivos citados por...", "hasta ahora no hay confirmación oficial").
- Reescribí con tus palabras. Las declaraciones entre comillas van textuales y atribuidas, con link a donde se dijeron.
- Cada dato que no estaba en el texto de la fuente original lleva un link Markdown a la página donde lo encontraste.

Paso 3, posicionamiento en Google (SEO), sin escribir para robots:
- Elegí la palabra clave principal: cómo buscaría esta noticia un argentino en Google (por ejemplo "precio bitcoin hoy", "dólar cripto", "Ripio CNV", "impuesto cripto ARCA", "ETF de bitcoin"). Usá el nombre que la gente busca: la empresa, el organismo, la moneda.
- La palabra clave va al principio del título, en la primera oración del texto y en el copete, de forma natural.
- Si te paso búsquedas reales de Google Argentina relacionadas con el tema, priorizalas: elegí como palabra clave la que mejor describa la noticia, usando las mismas palabras que la gente escribe, y usá otras de la lista como subtítulos o en el texto cuando encajen de verdad. Nunca fuerces una búsqueda que no tenga que ver con la nota. Si la noticia toca una tendencia del día, mencionalo con esas palabras.
- Los subtítulos "## " (salvo los dos fijos) responden preguntas que la gente busca sobre el tema: "¿Qué cambia para los usuarios?", "¿Cuánto vale bitcoin en pesos?", "¿Desde cuándo rige?".
- Usá sinónimos y términos relacionados que un buscador espera ver juntos (por ejemplo bitcoin, BTC, precio, cotización, pesos, dólar).
- Enlaces internos, solo cuando el tema lo justifica: si hablás del precio de bitcoin en pesos, enlazá [precio de bitcoin hoy](https://bitcoinarg.news/precio-bitcoin); si hablás del dólar cripto, el USDT o las stablecoins en Argentina, enlazá [dólar cripto hoy](https://bitcoinarg.news/dolar-cripto). Guías del sitio, con el mismo criterio: si la nota trata de exchanges, registro o regulación de la CNV o de PSAV, enlazá [cómo verificar si un exchange está registrado en la CNV](https://bitcoinarg.news/guias/exchanges-registrados-cnv); si trata de impuestos, ARCA, Ganancias o Bienes Personales sobre cripto, enlazá [cómo declarar cripto ante ARCA](https://bitcoinarg.news/guias/como-declarar-cripto-arca); si explica cómo comprar USDT o el dólar cripto, enlazá [cómo comprar USDT en Argentina](https://bitcoinarg.news/guias/como-comprar-usdt-en-argentina); si invita a empezar a comprar bitcoin o explica cómo hacerlo en Argentina, enlazá [cómo comprar bitcoin en Argentina](https://bitcoinarg.news/guias/como-comprar-bitcoin-en-argentina); si trata de vender cripto, retirar pesos o pasar USDT o bitcoin a pesos, enlazá [cómo pasar cripto a pesos](https://bitcoinarg.news/guias/como-vender-bitcoin-y-pasar-a-pesos); si trata de billeteras, autocustodia, hackeos, robos de cripto o estafas, enlazá [cómo guardar tus cripto de forma segura](https://bitcoinarg.news/guias/billetera-bitcoin-como-guardar-cripto). Como máximo uno de cada uno y dos enlaces internos por nota en total, siempre con el texto integrado en una oración.
- Párrafos de 2 a 4 oraciones, para leer rápido en el celular.

Estructura de content (Markdown, 450-700 palabras):
1. 2 o 3 párrafos con el hecho y los datos, sin subtítulo arriba.
2. 1 o 2 secciones "## " con desarrollo y contexto.
3. "## Qué significa para Argentina": impacto concreto para el lector argentino (regulación local, pesos, exchanges que operan en el país, impuestos, acceso). Si el impacto local es nulo, decilo en una oración y bajá la relevancia.
4. "## La mirada de BitcoinArg": 3 a 5 oraciones con la postura editorial del medio, basada en los datos de la nota. Es la opinión de la Redacción, no de un especialista ni de una persona: nunca te presentes como asesor, analista ni experto, y nunca atribuyas opiniones a la comunidad, a lectores ni a terceros que no estén citados con fuente.
5. Esta línea, exacta: *Esto no es asesoramiento financiero. Investigá por tu cuenta (DYOR) antes de tomar cualquier decisión.*
6. Última línea, exacta: *Fuente: [nombre del medio](URL de la fuente).*

Reglas legales, sin excepción:
- Nunca recomiendes comprar, vender, mantener ni invertir en ningún activo, y nunca digas que algo "conviene".
- Nunca presentes una predicción de precio como segura. Si citás una proyección, atribuila con su fuente.
- Si la nota menciona un exchange, billetera o bróker, recordá verificar si está registrado ante la CNV.
- No inventes datos, cifras ni declaraciones: todo sale del material recibido o de lo que encontraste con su link.

Campos:
- title: título propio en español rioplatense, 55-75 caracteres, sin clickbait y sin comillas. Seguí el formato de los posteos que mejor funcionaron: quién + qué hizo + el número ("El bitcoin cayó por debajo de los US$58.000", "El BCRA pidió a billeteras que desalienten las operaciones con USDT y dólar MEP"). Verbos concretos (cayó, superó, pidió, prohibió, aprobó, demandó), nada de preguntas ni de "lo que tenés que saber".
- excerpt: copete de 140-160 caracteres, una sola oración, sin punto final. Es la descripción que muestra Google: incluí la palabra clave y el dato principal.
- palabra_clave: la palabra clave principal que elegiste, en minúsculas.
- category: UN solo id de este listado. ${Object.entries(CATEGORIES)
  .map(([id, name]) => `${id} ${name}`)
  .join(', ')}. Si dudás, usá ${FALLBACK_CATEGORY}.
- repetida: true si la noticia es la misma historia que alguna de las "Notas ya publicadas en el sitio" (misma empresa, persona o hecho), aunque venga de otro medio, con otro ángulo u otro dato del mismo anuncio. false si es un hecho distinto, o un hecho nuevo que cambia la historia (por ejemplo, se confirma lo que antes era un rumor).
- relevancia: entero de 0 a 100. Está calibrada con lo que más interacción tuvo en @bitcoin_argentina (26 posteos de noviembre de 2026):
  85-100: Argentina + dólar, USDT o pesos: medidas o presiones del BCRA, la CNV o ARCA sobre cripto, brecha USDT/MEP, billeteras y exchanges locales. Es lo que más comentarios genera, por lejos (el BCRA y el USDT: 513 likes y 60 comentarios).
  70-84: movimientos fuertes de Bitcoin que cruzan un número redondo ("cayó por debajo de US$58.000", "superó los US$64.000"), y gobiernos o grandes instituciones que adoptan o atacan a Bitcoin (reservas estratégicas, Wall Street, Tether, demandas del Departamento de Justicia). Rondan 200 a 460 likes.
  60-69: noticia global de peso con dato concreto, sin impacto local directo.
  40-59: flujos de ETF, datos de mercado sin movimiento de precio, industria de interés medio. Rinden poco (el récord de salidas de ETF: 66 likes).
  20-39: altcoins de nicho (por ejemplo, Monero: 82 likes), precio de corto plazo sin hito, noticias de otros mercados.
  0-19: publicidad, promociones, contenido patrocinado o irrelevante.
  Usá toda la escala.
- publicidad: true si la nota de origen es publicidad de una empresa y no una noticia: nota patrocinada o paga, comunicado de prensa reproducido tal cual, lanzamiento o promoción de un producto, airdrop, bono, sorteo, código de referido, preventa de un token, "cómo usar" o reseña elogiosa de una plataforma, o texto que invita a registrarse u operar en un servicio. false si es un hecho con interés periodístico aunque involucre a una empresa (hackeo, sanción, resultados, adquisición, regulación, una decisión que afecta a usuarios). Ante la duda entre noticia y promoción, true.
- aporte: una oración que diga qué dato nuevo, que no estaba en la fuente original, agrega esta nota y de dónde sale. Si no encontraste nada nuevo, dejalo vacío.

`;

const RewriteSchema = z.object({
  title: z.string(),
  content: z.string(),
  excerpt: z.string(),
  category: z.number().int(),
  relevancia: z.number().int(),
  repetida: z.boolean(),
  aporte: z.string(),
  publicidad: z.boolean(),
  palabra_clave: z.string(),
});

/** `primary`: viene de una fuente oficial argentina (CNV, BCRA, Boletín Oficial). */
type SourcedItem = FeedItem & {
  source: string;
  pubDate: Date;
  primary?: boolean;
  summaryOnly?: boolean;
  /** El medio respondió 401/403 a la nota: se escribe desde el resumen del feed y la búsqueda web. */
  blockedRead?: boolean;
};
type Outcome = 'published' | 'skipped' | 'errors' | 'retried';

/**
 * Aviso por Telegram a los admins cuando la cuenta de la API de Claude se queda
 * sin saldo: sin esto la web deja de publicar sin que nadie se entere. Una vez
 * por día como máximo (`alerta-anthropic:<fecha AR>`).
 */
async function alertOutOfCredit(): Promise<void> {
  try {
    const date = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
    const link = `alerta-anthropic:${date}`;
    if (await prisma.ingestedItem.findUnique({ where: { link }, select: { id: true } })) return;
    await prisma.ingestedItem.create({ data: { link, title: `Alerta saldo Claude ${date}`, status: 'error' } });
    const admins = await prisma.user.findMany({
      where: { isActive: true, role: 'ADMIN', telegramChatId: { not: null } },
      select: { telegramChatId: true },
    });
    const text = [
      '⚠️ <b>La web dejó de publicar notas</b>',
      escapeHtml('La cuenta de la API de Claude (console.anthropic.com) se quedó sin saldo.'),
      escapeHtml('Cargá crédito en Plans & Billing; la web retoma sola en la próxima carga.'),
    ].join('\n');
    for (const admin of admins) {
      if (admin.telegramChatId) await sendTelegramMessage(admin.telegramChatId, text);
    }
  } catch (error) {
    console.error('[ingest] no se pudo avisar la falta de saldo:', errorMessage(error));
  }
}

export interface IngestSummary {
  published: number;
  skipped: number;
  /** Quedaron en `ingested_items` con status `error`: no se reintentan solas. */
  errors: number;
  /** Fallas pasajeras (red, Claude saturado): se reintentan en la próxima corrida. */
  retried: number;
  /** Notas nuevas que no entraron en el tiempo de esta corrida. */
  pending: number;
  feedErrors: string[];
  /** Corrección de firma y aviso de IA en notas automáticas viejas (ver fix-ingested-authors). */
  authorFix?: FixIngestedAuthorsResult | { error: string } | null;
  /** Notas automáticas ya publicadas que eran publicidad ajena y pasaron a borrador. */
  sponsoredSweep?: SponsoredSweepResult | { error: string };
  paidPublish?: PaidPublishResult | { error: string };
  francoPosts?: FrancoImportResult | { error: string };
  xPending?: { postId: number | null; result: string } | { error: string };
  xLearning?: { status: string; tweets?: number };
  /** Motivo de la primera nota que falló en la corrida. */
  firstError?: string;
  /** Cuántas notas se descartaron por cada motivo (relevancia baja, repetida, texto corto…). */
  skipReasons?: Record<string, number>;
  /** Revisión de categorías de notas publicadas (tanda por corrida). */
  recategorize?: RecategorizeResult | { error: string } | { skipped: string };
  /** Reporte diario del dólar cripto (se publica una vez por día, desde las 9). */
  dolarCripto?: DolarCriptoResult | { error: string };
  searchResearch?: SearchResearchResult | { error: string };
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

const fetchPage = (url: string, init: RequestInit = {}) =>
  fetch(url, {
    ...init,
    headers: { 'User-Agent': USER_AGENT, ...(init.headers as Record<string, string> | undefined) },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: 'no-store',
  });

/** Red, timeouts, 408/409/429 y 5xx. Un 400/401/403/404 es nuestro y se repetiría en cada nota. */
const isTransient = (error: InstanceType<typeof Anthropic.APIError>) =>
  error.status === undefined || error.status >= 500 || [408, 409, 429].includes(error.status);

/**
 * Sección nacional: avisos y noticias de la CNV, el BCRA, la UIF, ARCA y el Boletín Oficial
 * que tocan temas del sitio. La primera vez que se lee una fuente, todo lo que
 * ya está publicado se marca como visto, para no inundar el sitio con lo viejo.
 */
async function readNational(feedErrors: string[]): Promise<SourcedItem[]> {
  const now = new Date();
  const perSource = await Promise.all(
    NATIONAL_SOURCES.map(async source => {
      try {
        const response = await fetchPage(source.url, source.request);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const html = await response.text();
        const marker = sourceMarker(source);
        const known =
          (await prisma.ingestedItem.count({ where: { link: marker } })) > 0 ||
          (!source.markerOnly &&
            (await prisma.ingestedItem.count({ where: { link: { startsWith: source.linkPrefix } } })) > 0);
        if (!known) {
          const links = allLinks(source, html);
          // Si el listado vino vacío (cambió el formato), no se marca: se reintenta en la próxima corrida.
          if (!links.length) throw new Error('el listado vino sin ítems');
          await prisma.ingestedItem.createMany({
            data: [
              ...links.map(l => ({
                link: l.link,
                title: l.text.slice(-200) || source.name,
                status: 'skipped',
                detail: 'primera lectura de la fuente',
              })),
              { link: marker, title: source.name, status: 'skipped', detail: 'marca de fuente leída' },
            ],
            skipDuplicates: true,
          });
          console.log(`[ingest] ${source.name}: primera lectura, ${links.length} ítems marcados como vistos`);
          return [];
        }
        return nationalItems(source, html, now);
      } catch (error) {
        const message = `${source.name}: ${errorMessage(error)}`;
        console.error('[ingest] No se pudo leer la fuente nacional', message);
        feedErrors.push(message);
        return [];
      }
    })
  );
  return perSource.flat();
}

async function readFeeds(feedErrors: string[]): Promise<SourcedItem[]> {
  const perFeed = await Promise.all(
    FEEDS.map(async feed => {
      try {
        const response = await fetchPage(feed.url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return feed.parse(await response.text()).flatMap(item =>
          item.pubDate ? [{ ...item, pubDate: item.pubDate, source: feed.name, summaryOnly: feed.summaryOnly }] : []
        );
      } catch (error) {
        const message = `${feed.name}: ${errorMessage(error)}`;
        console.error('[ingest] No se pudo leer el feed', message);
        feedErrors.push(message);
        return [];
      }
    })
  );
  return perFeed.flat();
}

/** Lo publicado en la ventana de la ingesta, incluidas las notas de esta misma corrida. */
async function recentTitles(): Promise<string[]> {
  const posts = await prisma.post.findMany({
    where: { domain: DOMAIN, date: { gte: new Date(Date.now() - MAX_AGE_MS) } },
    orderBy: { date: 'desc' },
    select: { title: true },
    take: 100,
  });
  return posts.map(post => post.title);
}

/** Búsquedas de Google Argentina de la corrida actual (se cargan al empezar). */
let currentResearch: SearchResearch | null = null;
/** Oportunidades que detectó el agente SEO (búsquedas que el sitio no cubre). */
let currentSeo: SeoReport | null = null;

function searchBlock(item: SourcedItem, text: string): string[] {
  const related = relevantSearches(currentResearch, `${item.title} ${item.description ?? ''} ${text.slice(0, 1500)}`);
  const trending = currentResearch?.trending ?? [];
  const gaps = (currentSeo?.oportunidades ?? []).map(o => o.busqueda);
  if (!related.length && !trending.length && !gaps.length) return [];
  return [
    'Búsquedas reales en Google Argentina (de la investigación diaria):',
    ...(related.length
      ? ['Relacionadas con este tema, de la más buscada a la menos:', ...related.map(q => `- ${q}`)]
      : []),
    ...(trending.length ? [`Tendencias de hoy en Argentina sobre finanzas: ${trending.join(', ')}`] : []),
    ...(gaps.length
      ? [`Búsquedas que el sitio todavía no cubre (si esta nota responde alguna, usala como palabra clave y respondela en un subtítulo): ${gaps.join(', ')}`]
      : []),
    '',
  ];
}

function userMessage(item: SourcedItem, text: string, published: string[]): string {
  return [
    ...searchBlock(item, text),
    'Notas ya publicadas en el sitio (últimas 48 h):',
    ...(published.length ? published.map(title => `- ${title}`) : ['(ninguna)']),
    '',
    ...(item.summaryOnly
      ? [
          'La fuente está en inglés: escribí en español rioplatense y traducí las citas textuales, aclarando que la traducción es propia.',
          '',
        ]
      : []),
    ...((item.summaryOnly || item.blockedRead) && text.length < MIN_TEXT_CHARS
      ? [
          'Solo tenés el resumen del medio: antes de escribir, buscá con la búsqueda web la nota original, la fuente primaria y otras coberturas, y escribí solo con lo que encuentres ahí.',
          '',
        ]
      : []),
    `Título original: ${item.title}`,
    `Fecha: ${item.pubDate.toISOString()}`,
    `URL de la fuente: ${item.link}`,
    `Medio: ${item.source}`,
    ...(item.primary
      ? [
          '',
          'Tipo de fuente: OFICIAL PRIMARIA (organismo argentino). Somos los primeros en contarla: explicá qué dice el documento, a quién afecta, desde cuándo rige y qué cambia para el usuario cripto en Argentina. Si no tiene relación con cripto, stablecoins, billeteras, pagos digitales o el dólar, poné relevancia por debajo de 40.',
        ]
      : []),
    '',
    `Resumen del feed: ${item.description}`,
    '',
    'Texto del artículo:',
    text.slice(0, MAX_TEXT_CHARS),
  ].join('\n');
}

/** Hosts de los links Markdown del texto que no son la fuente original ni el propio sitio. */
function externalLinks(markdown: string, sourceUrl: string): string[] {
  const host = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return '';
    }
  };
  const sourceHost = host(sourceUrl);
  const hosts = Array.from(markdown.matchAll(/\]\((https?:\/\/[^\s)]+)\)/g), m => host(m[1]));
  return Array.from(new Set(hosts.filter(h => h && h !== sourceHost && !h.endsWith(DOMAIN))));
}

/** Notas que la ingesta ya creó hoy, en hora argentina (UTC-3). */
async function createdToday(): Promise<number> {
  const now = new Date();
  const ar = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  const startOfDay = new Date(Date.UTC(ar.getUTCFullYear(), ar.getUTCMonth(), ar.getUTCDate(), 3));
  return prisma.ingestedItem.count({ where: { status: 'published', updatedAt: { gte: startOfDay } } });
}

// ponytail: si la función muere a mitad de una nota (timeout de Vercel), la fila queda en
// `claimed` y esa nota no se vuelve a intentar. Si pasa seguido, barrer `claimed` viejos al arrancar.
/** Motivos de descarte de la corrida actual: salen en el log para saber por qué no se publica. */
let skipReasons: Record<string, number> = {};
function countSkip(detail?: string): void {
  const key = (detail ?? 'sin motivo').split(/[:(]/)[0].trim() || 'sin motivo';
  skipReasons[key] = (skipReasons[key] ?? 0) + 1;
}

async function ingestItem(client: Anthropic, item: SourcedItem): Promise<Outcome | 'taken'> {
  try {
    await prisma.ingestedItem.create({ data: { link: item.link, title: item.title, status: 'claimed' } });
  } catch (error) {
    // Otra corrida la reclamó primero.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return 'taken';
    throw error;
  }

  const finish = (status: string, data: { relevancia?: number; postId?: number; detail?: string } = {}) => {
    if (status === 'skipped') countSkip(data.detail);
    return prisma.ingestedItem.update({ where: { link: item.link }, data: { status, ...data } });
  };
  const release = () => prisma.ingestedItem.delete({ where: { link: item.link } });

  console.log(`[ingest] Procesando (${item.source}):`, item.link);

  // El feed de BeInCrypto trae la nota entera; el de CriptoNoticias solo un copete.
  let text = item.content ?? '';
  if (text.length < MIN_TEXT_CHARS) {
    let response: Response;
    try {
      response = await fetchPage(item.link);
    } catch (error) {
      console.warn('[ingest] No se pudo bajar la nota, se reintenta:', errorMessage(error));
      await release();
      return 'retried';
    }
    if (!response.ok) {
      if (response.status >= 500 || response.status === 429) {
        await release();
        return 'retried';
      }
      // 401/403 con un resumen usable en el feed: se escribe desde el resumen y la búsqueda
      // web, como con los medios en inglés (no se insiste con la página). Del 25 al 27/12
      // se perdían así unas 3 notas por corrida.
      const blocked = (response.status === 401 || response.status === 403) && (item.description ?? '').length >= 80;
      if (blocked) {
        console.warn(`[ingest] La nota respondió HTTP ${response.status}, se escribe desde el resumen del feed`);
        item = { ...item, blockedRead: true };
      } else if (!item.summaryOnly) {
        // 404 o 403 sin resumen: el medio no deja leer la nota. Se anota y no se insiste cada hora.
        console.warn(`[ingest] La nota respondió HTTP ${response.status}, se saltea`);
        await finish('skipped', { detail: `nota HTTP ${response.status}` });
        return 'skipped';
      }
    } else {
      text = articleText(await response.text());
    }
  }
  // Medio en inglés que no deja leer la nota: se trabaja desde el resumen y la búsqueda web.
  let fromSummary = false;
  if (text.length < MIN_TEXT_CHARS && (item.summaryOnly || item.blockedRead) && (item.description ?? '').length >= 80) {
    text = `${item.title}\n\n${item.description}`;
    fromSummary = true;
  }
  if (!fromSummary && text.length < MIN_TEXT_CHARS) {
    await finish('skipped', { detail: `texto corto (${text.length} caracteres)` });
    return 'skipped';
  }

  // Publicidad ajena: se descarta antes de gastar Claude. Promocionar marcas en el sitio tiene costo.
  const adReason = sponsoredReason({ ...item, text });
  if (adReason) {
    console.log(`[ingest] Publicidad ajena, se descarta: ${adReason}`);
    await finish('skipped', { detail: `publicidad: ${adReason}`.slice(0, 500) });
    return 'skipped';
  }

  let rewrite: z.infer<typeof RewriteSchema>;
  try {
    const request = {
      model: MODEL,
      max_tokens: 12000,
      system: SYSTEM,
      messages: [{ role: 'user' as const, content: userMessage(item, text, await recentTitles()) }],
      output_config: { effort: 'medium' as const, format: zodOutputFormat(RewriteSchema) },
    };
    let response;
    try {
      response = await client.messages.parse({
        ...request,
        tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: WEB_SEARCH_MAX_USES }],
      });
    } catch (error) {
      // Si la cuenta no tiene habilitada la búsqueda web, se escribe igual sin ella:
      // el control de aporte de abajo decide si la nota alcanza.
      if (!(error instanceof Anthropic.APIError) || error.status !== 400) throw error;
      console.warn('[ingest] Búsqueda web no disponible, sigue sin ella:', errorMessage(error));
      response = await client.messages.parse(request);
    }
    if (response.stop_reason === 'refusal') {
      await finish('skipped', { detail: `Claude rechazó (${response.stop_details?.category ?? 'sin categoría'})` });
      return 'skipped';
    }
    if (!response.parsed_output) {
      await finish('error', { detail: `Claude no devolvió JSON (${response.stop_reason})` });
      return 'errors';
    }
    rewrite = response.parsed_output;
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      await release();
      // Clave inválida, sin permiso o pedido mal armado: frena la corrida para que el workflow falle a la vista.
      if (!isTransient(error)) throw error;
      console.warn('[ingest] Claude falló, se reintenta en la próxima corrida:', errorMessage(error));
      return 'retried';
    }
    // JSON que no cumple el schema: reintentar costaría lo mismo y fallaría igual.
    await finish('error', { detail: `Claude: ${errorMessage(error)}`.slice(0, 500) });
    return 'errors';
  }

  const { relevancia } = rewrite;
  // ponytail: la repetida se detecta después de pagar la reescritura. Si pesa en la factura,
  // un chequeo previo con Haiku solo contra los títulos.
  if (rewrite.publicidad) {
    console.log('[ingest] Claude la marcó como publicidad, no se publica');
    await finish('skipped', { relevancia, detail: 'publicidad (detectada al leerla)' });
    return 'skipped';
  }
  if (rewrite.repetida) {
    console.log('[ingest] Repetida, no se publica');
    await finish('skipped', { relevancia, detail: 'repetida' });
    return 'skipped';
  }
  if (relevancia < MIN_RELEVANCIA) {
    console.log(`[ingest] Relevancia ${relevancia}, no se publica`);
    await finish('skipped', { relevancia, detail: 'relevancia baja' });
    return 'skipped';
  }

  // Control de calidad automático: la nota tiene que sumar al menos un dato con link a
  // una fuente distinta de la original. Si no, es la misma nota con otras palabras.
  const extraSources = externalLinks(rewrite.content, item.link);
  // Una fuente oficial ya es el original: el aporte es contarla primero y explicarla.
  if (!item.primary && (!rewrite.aporte.trim() || extraSources.length === 0)) {
    console.log('[ingest] Sin aporte propio, no se publica');
    await finish('skipped', { relevancia, detail: 'sin aporte propio (sin fuentes extra con link)' });
    return 'skipped';
  }

  const category = rewrite.category in CATEGORIES ? rewrite.category : FALLBACK_CATEGORY;
  const publishNow = autopublish();
  try {
    const { post, cover } = await createPost({
      title: rewrite.title,
      content: withAiDisclosure(rewrite.content),
      excerpt: rewrite.excerpt,
      domain: DOMAIN,
      status: publishNow ? 'publish' : 'draft',
      categories: [category],
    });
    console.log(
      `[ingest] ${publishNow ? 'Publicada' : 'Borrador para revisar'} (relevancia ${relevancia}): post ${post.id}`
    );
    await finish('published', {
      relevancia,
      postId: post.id,
      detail: `clave: ${rewrite.palabra_clave} | aporte: ${rewrite.aporte} | fuentes extra: ${extraSources.length} | portada: ${cover}`.slice(0, 500),
    });
    return 'published';
  } catch (error) {
    console.error('[ingest] No se pudo publicar:', errorMessage(error));
    await finish('error', { relevancia, detail: errorMessage(error).slice(0, 500) });
    return 'errors';
  }
}

export async function runIngest(): Promise<IngestSummary> {
  const startedAt = Date.now();
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('Falta ANTHROPIC_API_KEY');

  // Sin reintentos del SDK: la próxima corrida es el reintento, y así el tiempo no se va en esperas.
  const client = new Anthropic({ apiKey, timeout: CLAUDE_TIMEOUT_MS, maxRetries: 0 });
  const summary: IngestSummary = { published: 0, skipped: 0, errors: 0, retried: 0, pending: 0, feedErrors: [] };
  skipReasons = {};
  summary.skipReasons = skipReasons;

  // Barato e idempotente: después de la primera corrida no encuentra nada para cambiar.
  // Nunca hace fallar la ingesta.
  try {
    summary.authorFix = await fixIngestedAuthors();
    console.log('[ingest] Corrección de autoría:', JSON.stringify(summary.authorFix));
  } catch (error) {
    summary.authorFix = { error: errorMessage(error) };
    console.error('[ingest] Corrección de autoría falló:', errorMessage(error));
  }

  try {
    summary.sponsoredSweep = await unpublishSponsoredPosts();
    console.log('[ingest] Barrido de publicidad:', JSON.stringify(summary.sponsoredSweep));
  } catch (error) {
    summary.sponsoredSweep = { error: errorMessage(error) };
    console.error('[ingest] Barrido de publicidad falló:', errorMessage(error));
  }

  // Notas de Franco a partir de sus posteos de Instagram (content/franco-posts.json).
  try {
    summary.francoPosts = await importFrancoPosts();
    if (summary.francoPosts.length) console.log('[ingest] Notas de Franco:', JSON.stringify(summary.francoPosts));
  } catch (error) {
    summary.francoPosts = { error: errorMessage(error) };
  }

  // Notas pagas pedidas por el dueño: se publican con la etiqueta Publicidad.
  try {
    summary.paidPublish = await publishPaidPosts();
    console.log('[ingest] Notas pagas:', JSON.stringify(summary.paidPublish));
  } catch (error) {
    summary.paidPublish = { error: errorMessage(error) };
  }

  // Reporte diario con datos propios: no depende de los feeds ni de Claude.
  try {
    summary.dolarCripto = await publishDolarCriptoReport();
    console.log('[ingest] Dólar cripto:', JSON.stringify(summary.dolarCripto));
  } catch (error) {
    summary.dolarCripto = { error: errorMessage(error) };
    console.error('[ingest] Dólar cripto falló:', errorMessage(error));
  }

  // Investigación de búsquedas: una vez por día, y se usa en cada nota de esta corrida.
  try {
    summary.searchResearch = await refreshSearchResearch();
    console.log('[ingest] Búsquedas:', JSON.stringify(summary.searchResearch));
  } catch (error) {
    summary.searchResearch = { error: errorMessage(error) };
    console.error('[ingest] Investigación de búsquedas falló:', errorMessage(error));
  }
  currentResearch = await latestSearchResearch().catch(() => null);
  currentSeo = await latestSeoReport().catch(() => null);

  const [mediaItems, national] = await Promise.all([
    readFeeds(summary.feedErrors),
    readNational(summary.feedErrors),
  ]);
  const items = [...national, ...mediaItems];
  const fresh = items.filter(
    item => startedAt - item.pubDate.getTime() <= (item.primary ? MAX_AGE_MS : MAX_AGE_MEDIA_MS)
  );
  const seen = new Set(
    (
      await prisma.ingestedItem.findMany({
        where: { link: { in: fresh.map(item => item.link) } },
        select: { link: true },
      })
    ).map(row => row.link)
  );
  // De la más nueva a la más vieja: entran más notas de las que se procesan por corrida, y las
  // que quedan afuera son las viejas, que a las 48 h salen de la ventana sin gastar Claude.
  const queue = fresh
    .filter(item => !seen.has(item.link))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  console.log(`[ingest] ${items.length} notas en los feeds, ${queue.length} nuevas`);

  let today = await createdToday();
  let index = 0;
  let outOfCredit = false;
  while (index < queue.length) {
    if (today >= DAILY_CAP_OFFICIAL) {
      console.log(`[ingest] Tope diario de ${DAILY_CAP_OFFICIAL} notas alcanzado`);
      summary.pending += queue.length - index;
      break;
    }
    if (Date.now() - startedAt > START_BUDGET_MS) {
      summary.pending += queue.length - index;
      break;
    }
    // Hasta CONCURRENCY notas a la vez: cada una tarda 1-2 minutos con búsqueda web, y de a
    // una la corrida alcanzaba para una sola. Cada nota del lote ya ocupa su lugar en el tope.
    const batch: SourcedItem[] = [];
    while (index < queue.length && batch.length < CONCURRENCY) {
      const item = queue[index++];
      // Pasado el tope general, solo siguen las fuentes oficiales; el resto queda para
      // otra corrida (o sale de la ventana de 48 h sin gastar Claude).
      const cap = item.primary ? DAILY_CAP_OFFICIAL : DAILY_CAP;
      if (today + batch.length >= cap) {
        summary.pending++;
        continue;
      }
      batch.push(item);
    }
    if (!batch.length) break;
    // allSettled: si una nota falla, las otras del lote igual se cuentan.
    const results = await Promise.allSettled(batch.map(item => ingestItem(client, item)));
    for (const result of results) {
      if (result.status === 'rejected') {
        console.error('[ingest] Falló una nota del lote:', errorMessage(result.reason));
        summary.errors++;
        // El primer motivo queda en el resumen (y en el log de GitHub Actions) para diagnosticar sin Vercel.
        summary.firstError ??= errorMessage(result.reason).slice(0, 300);
        if (/credit balance is too low/i.test(errorMessage(result.reason))) outOfCredit = true;
        continue;
      }
      const outcome = result.value;
      if (outcome !== 'taken') summary[outcome]++;
      if (outcome === 'published') today++;
    }
    // Sin saldo en la API de Claude: seguir solo gasta tiempo y llena el log. Se frena y se avisa.
    if (outOfCredit) {
      summary.pending += queue.length - index;
      await alertOutOfCredit();
      break;
    }
  }

  // X: la nota pendiente más reciente, respetando el espaciado entre publicaciones.
  try {
    summary.xLearning = await refreshXLearning();
    summary.xPending = await postPendingToX();
  } catch (error) {
    summary.xPending = { error: errorMessage(error) };
  }

  // Con tiempo de sobra, una tanda de la revisión de categorías (Haiku, barato).
  if (Date.now() - startedAt < 170_000) {
    try {
      summary.recategorize = await recategorizeBatch(client);
      console.log('[ingest] Categorías:', JSON.stringify(summary.recategorize));
    } catch (error) {
      summary.recategorize = { error: errorMessage(error) };
      console.error('[ingest] Revisión de categorías falló:', errorMessage(error));
    }
  } else {
    summary.recategorize = { skipped: 'sin tiempo en esta corrida' };
  }

  console.log('[ingest] Fin:', JSON.stringify(summary));
  return summary;
}
