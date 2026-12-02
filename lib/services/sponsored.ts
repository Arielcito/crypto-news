import { prisma } from '@/lib/prisma';
import { hasAffiliateLinks, SPONSORED_TAG_SLUGS } from '@/lib/affiliate';

/**
 * Filtro de publicidad ajena. Los medios de donde sale la ingesta publican notas
 * pagas por empresas (patrocinadas, comunicados de prensa, publirreportajes).
 * Reescribirlas es regalarle publicidad a esa marca en este sitio: se descartan.
 *
 * Tres señales, de la más barata a la más cara:
 * 1. La URL o las categorías del feed dicen que es patrocinada o comunicado.
 * 2. El texto de la nota original lo declara ("contenido patrocinado", etc.).
 * 3. Claude marca `publicidad: true` al leerla (ver news-ingest.ts).
 *
 * Una nota que menciona un comunicado de una empresa ("según un comunicado...")
 * es una noticia normal: por eso "comunicado de prensa" solo cuenta como
 * categoría o URL, nunca dentro del texto.
 */

const SPONSORED_URL =
  /\/(patrocinad[oa]s?|contenido-patrocinado|sponsored|press-releases?|comunicados?-de-prensa|notas?-de-prensa|publirreportajes?|publicidad|branded(-content)?|partner(-content)?|advertorial|pr-?news)(\/|$|-)/i;

const SPONSORED_LABEL =
  /patrocinad|sponsored|press ?release|comunicados? de prensa|notas? de prensa|publirreportaje|publicidad|contenido (pago|promocionado|de marca|de socios)|partner content|advertorial|branded/i;

/** Frases con las que los medios declaran que una nota es paga. */
const SPONSORED_TEXT =
  /(este (art[ií]culo|contenido|post) (es|fue|est[aá]) (patrocinado|pagado|financiado|publicitario))|(contenido patrocinado)|(art[ií]culo patrocinado)|(nota patrocinada)|(patrocinado por)|(sponsored (post|article|content|by))|(this (article|content|post) (is|was) sponsored)|(publirreportaje)|(contenido publicitario)|(en colaboraci[oó]n con .{0,40} \(patrocinado\))/i;

/** Motivo si la nota de origen es publicidad, o null. */
export function sponsoredReason(item: {
  link: string;
  title: string;
  categories?: string[];
  description?: string;
  text?: string;
}): string | null {
  if (SPONSORED_URL.test(item.link)) return 'URL de nota patrocinada o comunicado';
  const label = item.categories?.find(c => SPONSORED_LABEL.test(c));
  if (label) return `categoría del feed: ${label}`;
  if (/^\s*(\[|\()?(patrocinado|sponsored|publicidad|press release)/i.test(item.title)) return 'título marcado como patrocinado';
  const body = `${item.description ?? ''}\n${item.text ?? ''}`;
  const m = body.match(SPONSORED_TEXT);
  if (m) return `el texto dice "${m[0].slice(0, 60)}"`;
  return null;
}

export interface SponsoredSweepResult {
  checked: number;
  unpublished: number[];
}

/**
 * Pasa a borrador las notas automáticas ya publicadas que son publicidad ajena:
 * la nota de origen tenía URL de patrocinada o el texto lo declara. No toca notas
 * con enlaces de afiliado propios (son publicidad paga a este sitio, ya etiquetada).
 * Idempotente: corre al inicio de cada ingesta y después no encuentra nada.
 */
export async function unpublishSponsoredPosts(): Promise<SponsoredSweepResult> {
  const ingested = await prisma.ingestedItem.findMany({
    where: { postId: { not: null } },
    select: { postId: true, link: true },
  });
  const linkByPost = new Map(ingested.map(i => [i.postId as number, i.link]));

  const posts = await prisma.post.findMany({
    where: {
      id: { in: Array.from(linkByPost.keys()) },
      status: 'publish',
      // Las notas pagas (etiqueta Publicidad) son publicidad propia: no se tocan.
      tags: { none: { slug: { in: SPONSORED_TAG_SLUGS } } },
    },
    select: { id: true, title: true, content: true },
  });

  const unpublished: number[] = [];
  for (const p of posts) {
    if (hasAffiliateLinks(p.content)) continue;
    const reason = sponsoredReason({ link: linkByPost.get(p.id) ?? '', title: p.title, text: p.content });
    if (!reason) continue;
    await prisma.post.update({ where: { id: p.id }, data: { status: 'draft' } });
    await prisma.ingestedItem.updateMany({
      where: { postId: p.id },
      data: { detail: `despublicada: publicidad ajena (${reason})`.slice(0, 500) },
    });
    unpublished.push(p.id);
  }
  return { checked: posts.length, unpublished };
}

/**
 * Notas pagas a publicar (pedido del dueño del sitio): se publican con la
 * etiqueta "Publicidad", que activa el aviso en la página. Idempotente.
 */
const PAID_TO_PUBLISH = [
  'ondo-finance-se-convierte-en-la-mayor-plataforma-de-tokenizaci-n-del-mundo-con-m-s-de-usd-4-000-millones-en-activos-reales',
];

export type PaidPublishResult = { slug: string; result: string; id?: number }[];

export async function publishPaidPosts(): Promise<PaidPublishResult> {
  const tag = await prisma.tag.upsert({
    where: { slug: 'publicidad' },
    create: { slug: 'publicidad', name: 'Publicidad', domain: 'bitcoinarg.news', description: 'Contenido pago de anunciantes' },
    update: {},
  });
  const out: PaidPublishResult = [];
  for (const slug of PAID_TO_PUBLISH) {
    const post = await prisma.post.findFirst({
      where: { slug },
      select: { id: true, domain: true, status: true, isActive: true, tags: { select: { slug: true } } },
    });
    const short = slug.slice(0, 60);
    if (!post) {
      out.push({ slug: short, result: 'no existe' });
      continue;
    }
    if (post.domain !== 'bitcoinarg.news') {
      out.push({ slug: short, result: `es de otro dominio (${post.domain})`, id: post.id });
      continue;
    }
    const tagged = post.tags.some((t: { slug: string }) => t.slug === 'publicidad');
    if (post.status === 'publish' && post.isActive && tagged) {
      out.push({ slug: short, result: 'ya publicada', id: post.id });
      continue;
    }
    await prisma.post.update({
      where: { id: post.id },
      data: {
        status: 'publish',
        isActive: true,
        ...(post.status === 'publish' ? {} : { date: new Date() }),
        tags: { connect: { id: tag.id } },
      },
    });
    out.push({ slug: short, result: 'publicada con etiqueta Publicidad', id: post.id });
  }
  return out;
}
