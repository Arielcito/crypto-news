import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { latestXLearning, learningBlock } from '@/lib/services/x-learning';

/**
 * Texto de los tweets de cada nota, escrito para X y no como "título + link":
 * el algoritmo de X baja el alcance de los posts con links externos, de los
 * textos promocionales repetidos y de los posts en ráfaga. Por eso: tweet
 * principal sin link con el dato y por qué importa, hilo corto en las noticias
 * fuertes y en las que traen un dato extra, y el link a la nota en la última respuesta (lo arma x.ts).
 */

const MODEL = 'claude-haiku-5-5';
const TIMEOUT_MS = 30_000;
export const TWEET_LIMIT = 270;

const XCopySchema = z.object({
  portada: z.string(),
  etiqueta: z.string(),
  tweet: z.string(),
  hilo: z.array(z.string()),
});

export type XCopy = z.infer<typeof XCopySchema>;

const SYSTEM = `Sos el editor de X de Bitcoin Argentina (@BitcoinArgOK), el medio cripto argentino que en Instagram (@bitcoin_argentina, 48 mil seguidores) cuenta las noticias con una placa de portada y un texto informativo. En X hacés lo mismo, adaptado: cada nota sale con su placa (la armamos con "portada" y "etiqueta") y un tweet que se lee completo sin abrir nada.

Cómo comunica Bitcoin Argentina (tomalo de sus posteos de Instagram que mejor funcionan):
- La portada interpreta la noticia, no la repite: "Wall Street se rinde ante una de las principales ventajas del mercado cripto" (nota: Nasdaq y NYSE operarán 23 h por día). "Rusia ya opera Bitcoin en sus bolsas". Corta, con tensión, sin clickbait falso.
- El texto es periodístico y sobrio: primero el hecho con quién, qué y el número; después el contexto que lo vuelve importante; y si corresponde, la aclaración honesta ("Por ahora es un memorando: no hay fecha de lanzamiento").
- Español rioplatense, tuteo de "vos" solo si le hablás al lector. Nada de emojis en cadena, nada de "🚨 ÚLTIMO MOMENTO", nada de hashtags de relleno.

Qué devolvés:
- portada: titular de placa de 35 a 75 caracteres, el gancho interpretativo. Sin punto final. Sin comillas.
- etiqueta: sección de la placa, 1 a 3 palabras separadas por " · " (por ejemplo "BITCOIN · MERCADO", "ARGENTINA · BCRA", "REGULACIÓN", "STABLECOINS", "WALL STREET · MERCADOS").
- tweet: hasta 260 caracteres. Una primera línea fuerte (el hecho con el número o el nombre propio), un salto de línea, y una o dos oraciones con el contexto o el ángulo argentino si existe. Tiene que aportar algo que la placa no dice: no copies la portada. Como mucho 1 emoji, y 1 hashtag solo si es el tema del día ($BTC, #Bitcoin, #USDT). Sin links ni "link en la respuesta" ni "nota completa".
- hilo: en noticias fuertes (afecta al dólar, al BCRA, la CNV o ARCA, impuestos, bitcoin cruzando un número redondo, hackeos grandes, gobiernos o grandes instituciones), 1 o 2 tweets de hasta 260 caracteres con datos nuevos que no estén en el principal; el último puede cerrar con una pregunta concreta sobre la noticia que invite a responder (por ejemplo "¿Lo usarías si lo habilitan acá?"), nunca un "¿qué opinás?" genérico. En noticias comunes que tienen impacto en Argentina o números concretos (montos, porcentajes, precios, fechas), 1 tweet con un dato extra de la nota que no esté en el principal. Hilo vacío [] solo si la nota no tiene ningún dato nuevo que agregar.
- La prioridad es informar y generar conversación: las respuestas son lo que más alcance da en X. Cuando la noticia lo permite (afecta el bolsillo, divide opiniones, toca a Argentina), cerrá el tweet principal con una pregunta concreta y fácil de contestar. No en todos: si la noticia es puramente informativa, informá.
- Prohibido: inventar datos (todo sale de la nota), recomendar comprar o vender, prometer ganancias, mayúsculas sostenidas, sonar a bot o a comunicado de prensa.`;

export async function generateXCopy(
  post: {
    title: string;
    excerpt: string | null;
    content: string;
    categories?: { name: string }[];
  },
  estilo?: { id: string; instruccion: string } | null,
): Promise<XCopy | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  try {
    const client = new Anthropic({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 });
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 1200,
      system: [SYSTEM, learningBlock(await latestXLearning().catch(() => null))].filter(Boolean).join('\n\n'),
      messages: [
        {
          role: 'user',
          content: `${estilo ? `Estilo del tweet principal para esta nota (es un experimento: respetalo aunque los ejemplos de arriba usen otro): ${estilo.instruccion}\n\n` : ''}Sección: ${post.categories?.[0]?.name ?? ''}\nTítulo: ${post.title}\nCopete: ${post.excerpt ?? ''}\n\nNota:\n${post.content.slice(0, 5000)}`,
        },
      ],
      output_config: { format: zodOutputFormat(XCopySchema) },
    });
    const copy = response.parsed_output;
    if (!copy?.tweet?.trim()) return null;
    const clean = (s: string) => s.replace(/https?:\/\/\S+/g, '').trim();
    const clip = (s: string) => (s.length <= TWEET_LIMIT ? s : `${s.slice(0, TWEET_LIMIT - 1).trimEnd()}…`);
    const oneLine = (str: string, max: number) => clean(str).replace(/\s+/g, ' ').replace(/[."]+$/, '').slice(0, max);
    return {
      portada: oneLine(copy.portada, 90),
      etiqueta: oneLine(copy.etiqueta, 40),
      tweet: clip(clean(copy.tweet)),
      hilo: copy.hilo.map(clean).filter(Boolean).slice(0, 2).map(clip),
    };
  } catch (error) {
    console.error('[x] no se pudo escribir el tweet con IA:', error instanceof Error ? error.message : String(error));
    return null;
  }
}
