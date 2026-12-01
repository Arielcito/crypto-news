import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

/**
 * Categorías que le faltan a las notas ya publicadas. Muchas notas de regulación,
 * stablecoins o hackeos quedaron solo en "Bitcoin" o "Mercados", y no aparecen en
 * la categoría que corresponde.
 *
 * No se tocan las categorías de la nota (la primera define su URL y su canónica):
 * las que faltan se guardan como fila `recat:<postId>` en `ingested_items`, y la
 * página de cada categoría suma esas notas. Así ninguna URL cambia y todo se
 * deshace borrando esas filas.
 *
 * Corre en tandas al inicio de cada ingesta, con Haiku, hasta revisar todas.
 */

const DOMAIN = 'bitcoinarg.news';
const MARKER = 'recat:';
const MODEL = 'claude-haiku-5-5';
const PER_CALL = 25;
const CALLS_PER_RUN = 4;

const CATEGORIES: Record<number, string> = {
  174: 'Regulación: leyes, normas, reguladores (CNV, BCRA, SEC, ARCA), impuestos, prohibiciones, sanciones y causas judiciales',
  162: 'Stablecoins: USDT, USDC, stablecoins del peso, emisores como Tether o Circle',
  163: 'Hackeo: robos, ataques, estafas, exploits y fraudes',
  175: 'Mercados: precios, ETF, flujos de inversión, empresas cotizantes, resultados',
  173: 'Bitcoin: la red, minería, halving, desarrollo y adopción de bitcoin',
  176: 'Adopción: uso real de cripto por personas, comercios, empresas y países',
  80: 'Tokenización: activos del mundo real (RWA) en blockchain, acciones o bonos tokenizados',
  177: 'Geopolítica: gobiernos, elecciones, conflictos y relaciones entre países que afectan a cripto',
};

const ResultSchema = z.object({
  notas: z.array(z.object({ id: z.number().int(), categorias: z.array(z.number().int()) })),
});

/** Ids de notas con una categoría agregada por la revisión. Lo usa la página de categoría. */
export async function extraPostIdsForCategories(categoryIds: number[]): Promise<number[]> {
  const rows = await prisma.ingestedItem.findMany({
    where: {
      link: { startsWith: MARKER },
      OR: categoryIds.map(id => ({ detail: { contains: `,${id},` } })),
    },
    select: { link: true },
  });
  return rows.map(r => Number(r.link.slice(MARKER.length))).filter(Number.isInteger);
}

export interface RecategorizeResult {
  reviewed: number;
  added: number;
  pending: number;
}

export async function recategorizeBatch(client: Anthropic): Promise<RecategorizeResult> {
  const done = await prisma.ingestedItem.findMany({
    where: { link: { startsWith: MARKER } },
    select: { link: true },
  });
  const reviewedIds = done.map(r => Number(r.link.slice(MARKER.length))).filter(Number.isInteger);

  const where = { domain: DOMAIN, status: 'publish', isActive: true, id: { notIn: reviewedIds } };
  const pendingBefore = await prisma.post.count({ where });
  const posts = await prisma.post.findMany({
    where,
    select: { id: true, title: true, excerpt: true, categories: { select: { id: true } } },
    orderBy: { date: 'desc' },
    take: PER_CALL * CALLS_PER_RUN,
  });

  let added = 0;
  for (let i = 0; i < posts.length; i += PER_CALL) {
    const batch = posts.slice(i, i + PER_CALL);
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      system: `Clasificás notas de un medio cripto argentino. Para cada nota, devolvé TODAS las categorías que le corresponden de este listado (puede ser más de una), solo por su tema principal y secundarios claros:\n${Object.entries(
        CATEGORIES
      )
        .map(([id, desc]) => `${id} = ${desc}`)
        .join('\n')}\nNo agregues una categoría por una mención al pasar.`,
      messages: [
        {
          role: 'user',
          content: batch
            .map(p => `id ${p.id}: ${p.title}${p.excerpt ? ` | ${p.excerpt.slice(0, 200)}` : ''}`)
            .join('\n'),
        },
      ],
      output_config: { format: zodOutputFormat(ResultSchema) },
    });
    const byId = new Map((response.parsed_output?.notas ?? []).map(n => [n.id, n.categorias]));

    for (const post of batch) {
      const current = new Set(post.categories.map(c => c.id));
      const extra = (byId.get(post.id) ?? []).filter(id => id in CATEGORIES && !current.has(id));
      added += extra.length;
      await prisma.ingestedItem.upsert({
        where: { link: `${MARKER}${post.id}` },
        create: {
          link: `${MARKER}${post.id}`,
          title: post.title.slice(0, 300),
          status: 'skipped',
          detail: `cats:,${extra.join(',')},`,
        },
        update: { detail: `cats:,${extra.join(',')},` },
      });
    }
  }

  return { reviewed: posts.length, added, pending: Math.max(0, pendingBefore - posts.length) };
}
