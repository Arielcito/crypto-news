import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { GUIDES } from '@/lib/guides';
import { escapeHtml, sendTelegramMessage } from '@/lib/services/telegram';
import { latestSearchResearch, refreshSearchResearch } from '@/lib/services/search-research';

/**
 * Agente SEO. Corre una vez por día (cron propio) y hace tres cosas:
 *
 * 1. Investiga qué se busca en Google Argentina (search-research).
 * 2. Optimiza el título para Google y la meta descripción de notas ya
 *    publicadas, usando las búsquedas reales. No toca el título visible ni el
 *    texto: guarda la versión SEO en `ingested_items` (`seo:<postId>`) y la
 *    página de la nota la usa en sus metadatos. Se deshace borrando esas filas.
 * 3. Detecta oportunidades: búsquedas populares que el sitio no cubre. Van al
 *    informe del día (`seo-agent:AAAA-MM-DD`), al redactor automático y por
 *    Telegram a los admins.
 */

const DOMAIN = 'bitcoinarg.news';
const MODEL = 'claude-sonnet-5-5';
const SEO_PREFIX = 'seo:';
const REPORT_PREFIX = 'seo-agent:';
/** Notas a revisar por día. */
const PER_DAY = 15;
/** Una nota optimizada no se vuelve a tocar hasta pasados estos días. */
const REVIEW_AFTER_DAYS = 30;
const LOOKBACK_DAYS = 60;

export type SeoOverride = { title: string; description: string; keyword: string; at: string };

export type SeoOpportunity = { busqueda: string; tema: string; motivo: string; formato: string };

export type SeoReport = {
  date: string;
  resumen: string;
  optimizadas: { postId: number; titulo: string; seoTitle: string; keyword: string }[];
  oportunidades: SeoOpportunity[];
};

export type SeoAgentResult =
  | { status: 'done'; date: string; optimizadas: number; oportunidades: number; telegram: number }
  | { status: 'already-done'; date: string }
  | { status: 'skipped'; reason: string };

const AgentSchema = z.object({
  resumen: z.string(),
  optimizaciones: z.array(
    z.object({
      postId: z.number().int(),
      seoTitle: z.string(),
      metaDescription: z.string(),
      keyword: z.string(),
    })
  ),
  oportunidades: z.array(
    z.object({
      busqueda: z.string(),
      tema: z.string(),
      motivo: z.string(),
      formato: z.string(),
    })
  ),
});

const SYSTEM = `Sos el especialista SEO de BitcoinArg News (bitcoinarg.news), medio de noticias de bitcoin, cripto y finanzas para Argentina. Trabajás con datos reales: las búsquedas que la gente hace en Google Argentina (sugerencias de Google, de la más buscada a la menos) y las tendencias del día.

Tarea 1, optimizar notas publicadas. Para cada nota de la lista decidí si su título para Google y su meta descripción se pueden mejorar con una búsqueda real de la lista que describa la nota de verdad. Si el título actual ya es bueno, no la incluyas.
- seoTitle: hasta 60 caracteres, la búsqueda (o sus palabras principales) al principio, en español rioplatense, sin clickbait, sin mayúsculas sostenidas, sin el nombre del sitio. Tiene que decir lo mismo que la nota: nada que la nota no diga.
- metaDescription: entre 120 y 155 caracteres, con el dato principal de la nota y la palabra clave; invita a leer sin exagerar.
- keyword: la búsqueda que usaste, en minúsculas.
- Nunca inventes cifras, fechas ni nombres que no estén en el título o el resumen de la nota.

Tarea 2, oportunidades. Elegí hasta 5 búsquedas populares de la lista que el sitio no cubre bien (mirá los títulos publicados y las guías) y que encajan con el medio. Para cada una: busqueda (textual), tema (de qué trataría el contenido), motivo (por qué conviene, en una oración) y formato ("nota" si es actualidad, "guía" si es una consulta permanente, "página en vivo" si pide un dato que cambia todo el tiempo). No propongas temas ajenos al nicho ni consejos de inversión.

resumen: 2 o 3 oraciones para el dueño del sitio, en lenguaje simple: qué se está buscando y qué hiciste.`;

const arDate = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(now);

const clip = (text: string, max: number) => (text.length <= max ? text : text.slice(0, max - 1).trimEnd() + '…');

/** Título y descripción SEO de una nota, si el agente la optimizó. Lo usa la página de la nota. */
export async function seoOverrideFor(postId: number): Promise<SeoOverride | null> {
  const row = await prisma.ingestedItem.findUnique({ where: { link: `${SEO_PREFIX}${postId}` }, select: { detail: true } });
  if (!row?.detail) return null;
  try {
    return JSON.parse(row.detail) as SeoOverride;
  } catch {
    return null;
  }
}

/** El informe más reciente del agente (últimos 7 días). */
export async function latestSeoReport(): Promise<SeoReport | null> {
  const row = await prisma.ingestedItem.findFirst({
    where: { link: { startsWith: REPORT_PREFIX }, createdAt: { gte: new Date(Date.now() - 7 * 24 * 3600_000) } },
    orderBy: { createdAt: 'desc' },
    select: { detail: true },
  });
  if (!row?.detail) return null;
  try {
    return JSON.parse(row.detail) as SeoReport;
  } catch {
    return null;
  }
}

async function notifyAdmins(report: SeoReport): Promise<number> {
  const admins = await prisma.user.findMany({
    where: { isActive: true, role: 'ADMIN', telegramChatId: { not: null } },
    select: { telegramChatId: true },
  });
  if (!admins.length) return 0;
  const lines = [
    '<b>Agente SEO · informe del día</b>',
    escapeHtml(report.resumen),
    '',
    `<b>Notas optimizadas:</b> ${report.optimizadas.length}`,
    ...report.optimizadas.slice(0, 5).map(o => `• ${escapeHtml(o.seoTitle)} <i>(${escapeHtml(o.keyword)})</i>`),
    ...(report.oportunidades.length
      ? ['', '<b>Oportunidades (se busca y no lo cubrimos):</b>', ...report.oportunidades.map(o => `• "${escapeHtml(o.busqueda)}" → ${escapeHtml(o.formato)}: ${escapeHtml(o.tema)}`)]
      : []),
  ];
  let sent = 0;
  for (const admin of admins) {
    if (admin.telegramChatId && (await sendTelegramMessage(admin.telegramChatId, lines.join('\n')))) sent++;
  }
  return sent;
}

export async function runSeoAgent(now = new Date()): Promise<SeoAgentResult> {
  const date = arDate(now);
  const reportLink = `${REPORT_PREFIX}${date}`;
  if (await prisma.ingestedItem.findUnique({ where: { link: reportLink }, select: { id: true } })) {
    return { status: 'already-done', date };
  }
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return { status: 'skipped', reason: 'falta ANTHROPIC_API_KEY' };

  await refreshSearchResearch(now).catch(() => null);
  const research = await latestSearchResearch();
  if (!research) return { status: 'skipped', reason: 'no hay investigación de búsquedas' };

  // Notas candidatas: publicadas en los últimos 60 días, sin optimizar en los últimos 30.
  const since = new Date(now.getTime() - LOOKBACK_DAYS * 24 * 3600_000);
  type Candidate = { id: number; title: string; excerpt: string | null; content: string };
  const posts: Candidate[] = await prisma.post.findMany({
    where: { domain: DOMAIN, status: 'publish', isActive: true, date: { gte: since } },
    orderBy: { date: 'desc' },
    select: { id: true, title: true, excerpt: true, content: true },
    take: 200,
  });
  const recentSeo = await prisma.ingestedItem.findMany({
    where: {
      link: { in: posts.map(p => `${SEO_PREFIX}${p.id}`) },
      updatedAt: { gte: new Date(now.getTime() - REVIEW_AFTER_DAYS * 24 * 3600_000) },
    },
    select: { link: true },
  });
  const done = new Set(recentSeo.map((r: { link: string }) => r.link));
  const candidates = posts.filter(p => !done.has(`${SEO_PREFIX}${p.id}`)).slice(0, PER_DAY);

  const searches = Object.entries(research.suggestions)
    .map(([tema, frases]) => `- ${tema}: ${frases.join(' | ')}`)
    .join('\n');
  const userMessage = [
    `Búsquedas reales en Google Argentina (${research.date}):`,
    searches,
    research.trending.length ? `Tendencias del día sobre finanzas: ${research.trending.join(', ')}` : '',
    '',
    'Guías permanentes del sitio:',
    ...GUIDES.map(g => `- ${g.title}`),
    '',
    'Títulos publicados en los últimos 60 días:',
    ...posts.slice(0, 120).map(p => `- ${p.title}`),
    '',
    'Notas para optimizar:',
    ...candidates.map(
      p =>
        `postId ${p.id}\nTítulo: ${p.title}\nResumen: ${(p.excerpt || p.content).replace(/\s+/g, ' ').slice(0, 400)}`
    ),
  ].join('\n');

  const client = new Anthropic({ apiKey, timeout: 150_000, maxRetries: 1 });
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 6000,
    system: SYSTEM,
    messages: [{ role: 'user', content: userMessage }],
    output_config: { format: zodOutputFormat(AgentSchema) },
  });
  const output = response.parsed_output;
  if (!output) return { status: 'skipped', reason: 'el modelo no devolvió un resultado válido' };

  const byId = new Map(candidates.map(p => [p.id, p]));
  const optimizadas: SeoReport['optimizadas'] = [];
  for (const o of output.optimizaciones) {
    const post = byId.get(o.postId);
    const title = o.seoTitle.trim();
    const description = o.metaDescription.trim();
    if (!post || title.length < 15 || description.length < 60) continue;
    const override: SeoOverride = {
      title: clip(title, 70),
      description: clip(description, 160),
      keyword: o.keyword.trim().toLowerCase(),
      at: now.toISOString(),
    };
    await prisma.ingestedItem.upsert({
      where: { link: `${SEO_PREFIX}${post.id}` },
      create: { link: `${SEO_PREFIX}${post.id}`, title: post.title.slice(0, 200), status: 'skipped', postId: post.id, detail: JSON.stringify(override) },
      update: { detail: JSON.stringify(override), postId: post.id },
    });
    optimizadas.push({ postId: post.id, titulo: post.title, seoTitle: override.title, keyword: override.keyword });
  }
  // Las candidatas que el agente dejó como están también cuentan como revisadas:
  // fila sin detalle (la página no cambia nada) para no revisarlas todos los días.
  const touched = new Set(optimizadas.map(o => o.postId));
  for (const post of candidates.filter(p => !touched.has(p.id))) {
    await prisma.ingestedItem.upsert({
      where: { link: `${SEO_PREFIX}${post.id}` },
      create: { link: `${SEO_PREFIX}${post.id}`, title: post.title.slice(0, 200), status: 'skipped', postId: post.id },
      update: { status: 'skipped' },
    });
  }

  const report: SeoReport = {
    date,
    resumen: output.resumen.trim(),
    optimizadas,
    oportunidades: output.oportunidades.slice(0, 5),
  };
  await prisma.ingestedItem.create({
    data: { link: reportLink, title: `Agente SEO ${date}`, status: 'skipped', detail: JSON.stringify(report) },
  });
  const telegram = await notifyAdmins(report).catch(() => 0);
  return { status: 'done', date, optimizadas: optimizadas.length, oportunidades: report.oportunidades.length, telegram };
}
