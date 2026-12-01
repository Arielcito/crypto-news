import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { escapeHtml, sendTelegramMessage } from '@/lib/services/telegram';

/**
 * Texto de carrusel de Instagram para cada nota publicada, con el formato de los
 * posteos que mejor funcionan en @bitcoin_argentina (relevados en noviembre de
 * 2026): página 1 con etiqueta de categoría y título con el dato; página 2 con el
 * dato complementario; página 3 la placa fija de "Seguinos"; y la descripción en
 * dos párrafos informativos. Llega por Telegram a los admins, listo para diseñar.
 */

const MODEL = 'claude-haiku-5-5';
const TIMEOUT_MS = 40_000;

const CarouselSchema = z.object({
  etiqueta: z.string(),
  pagina1: z.string(),
  pagina2: z.string(),
  descripcion: z.string(),
  hashtags: z.array(z.string()),
});

export type Carousel = z.infer<typeof CarouselSchema>;

const SYSTEM = `Escribís el texto de un carrusel de Instagram para @bitcoin_argentina a partir de una nota del sitio. Copiá el formato de sus posteos que mejor funcionan:

- etiqueta: categoría en mayúsculas, con el formato "TEMA · LUGAR" o "TEMA · SUBTEMA" (ejemplos: "REGULACIÓN · ARGENTINA", "BITCOIN · PRECIO", "WALL STREET · MERCADOS", "BITCOIN · ETF").
- pagina1: el título de la placa, 60 a 95 caracteres: quién + qué hizo + el número. Verbos concretos (cayó, superó, pidió, aprobó). Ejemplos reales: "El BCRA pidió a billeteras y plataformas cripto que desalienten las operaciones con USDT y dólar MEP", "Los ETF de Bitcoin registran una salida histórica de capital, noviembre marca un récord negativo".
- pagina2: segunda placa, 60 a 95 caracteres, con el dato que completa la historia (ejemplo: "El USDT cotiza cerca de 5,8% por encima del dólar MEP, y el Banco Central no confirmó la medida").
- descripcion: dos párrafos informativos, 120 a 200 palabras en total, en español rioplatense neutro, con cifras, fechas y fuentes atribuidas ("según..."). Sin opiniones, sin recomendaciones de inversión, sin emojis. Termina con la línea: "Nota completa en bitcoinarg.news (link en la bio)."
- hashtags: 4 o 5, en minúsculas, sin el #, relevantes (por ejemplo bitcoin, criptomonedas, argentina, btc, stablecoins).

No inventes datos: todo sale de la nota.`;

export async function generateCarousel(post: { title: string; excerpt: string | null; content: string }): Promise<Carousel | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const client = new Anthropic({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 });
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 2000,
    system: SYSTEM,
    messages: [
      {
        role: 'user',
        content: `Título: ${post.title}\nCopete: ${post.excerpt ?? ''}\n\nNota:\n${post.content.slice(0, 6000)}`,
      },
    ],
    output_config: { format: zodOutputFormat(CarouselSchema) },
  });
  return response.parsed_output ?? null;
}

function carouselMessage(carousel: Carousel, url: string): string {
  const tags = carousel.hashtags.map(h => `#${h.replace(/^#/, '')}`).join(' ');
  return [
    '<b>🖼 Carrusel listo para Instagram</b>',
    '',
    `<b>Página 1</b>`,
    `[${escapeHtml(carousel.etiqueta)}]`,
    escapeHtml(carousel.pagina1),
    '',
    `<b>Página 2</b>`,
    escapeHtml(carousel.pagina2),
    '',
    `<b>Página 3</b>`,
    'Placa fija "Seguinos"',
    '',
    '<b>Descripción</b>',
    escapeHtml(carousel.descripcion),
    '',
    escapeHtml(tags),
    '',
    `Nota: ${escapeHtml(url)}`,
  ].join('\n');
}

/**
 * Genera el carrusel y lo manda por privado a los admins con Telegram vinculado.
 * Nunca lanza: si falla, la nota ya se publicó igual.
 */
export async function sendCarouselToAdmins(post: {
  title: string;
  excerpt: string | null;
  content: string;
  url: string;
}): Promise<number> {
  try {
    const admins = await prisma.user.findMany({
      where: { isActive: true, role: 'ADMIN', telegramChatId: { not: null } },
      select: { telegramChatId: true },
    });
    if (admins.length === 0) return 0;
    const carousel = await generateCarousel(post);
    if (!carousel) return 0;
    const text = carouselMessage(carousel, post.url);
    let sent = 0;
    for (const admin of admins) {
      if (admin.telegramChatId && (await sendTelegramMessage(admin.telegramChatId, text))) sent++;
    }
    return sent;
  } catch (error) {
    console.error('[carousel] No se pudo generar o enviar:', error instanceof Error ? error.message : error);
    return 0;
  }
}
