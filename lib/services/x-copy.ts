import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';

/**
 * Texto de los tweets de cada nota, escrito para X y no como "título + link":
 * el algoritmo de X baja el alcance de los posts con links externos, de los
 * textos promocionales repetidos y de los posts en ráfaga. Por eso: tweet
 * principal sin link con el dato y por qué importa, hilo corto solo para las
 * noticias fuertes, y el link a la nota en la última respuesta (lo arma x.ts).
 */

const MODEL = 'claude-haiku-5-5';
const TIMEOUT_MS = 30_000;
export const TWEET_LIMIT = 270;

const XCopySchema = z.object({
  tweet: z.string(),
  hilo: z.array(z.string()),
});

export type XCopy = z.infer<typeof XCopySchema>;

const SYSTEM = `Escribís los tweets de @BitcoinArgOK (Bitcoin Argentina) para compartir una nota del sitio en X. Español rioplatense, tono de medio informado y cercano, como lo escribiría una persona del equipo (no un bot).

- tweet: el tweet principal, hasta 260 caracteres. Arranca con el dato más fuerte (quién, qué, el número) y suma en una frase por qué le importa a alguien en Argentina. Variá la forma de empezar: no siempre "🚨", no siempre "ÚLTIMO MOMENTO". Como mucho 1 emoji y 1 hashtag (o ninguno). Sin links, sin "link en la respuesta", sin "nota completa".
- hilo: solo si la noticia es fuerte (afecta el dólar, el BCRA, la CNV, impuestos, bitcoin en máximos o caídas grandes, hackeos grandes, grandes instituciones). Entonces 1 o 2 tweets más de hasta 260 caracteres cada uno, que agreguen contexto o datos nuevos (no repitan el principal). Si la noticia es común, hilo vacío [].
- Prohibido: inventar datos (todo sale de la nota), recomendar comprar o vender, prometer ganancias, preguntas tipo "¿qué opinás?" vacías, mayúsculas sostenidas.`;

export async function generateXCopy(post: { title: string; excerpt: string | null; content: string }): Promise<XCopy | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  try {
    const client = new Anthropic({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 });
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 1200,
      system: SYSTEM,
      messages: [
        { role: 'user', content: `Título: ${post.title}\nCopete: ${post.excerpt ?? ''}\n\nNota:\n${post.content.slice(0, 5000)}` },
      ],
      output_config: { format: zodOutputFormat(XCopySchema) },
    });
    const copy = response.parsed_output;
    if (!copy?.tweet?.trim()) return null;
    const clean = (s: string) => s.replace(/https?:\/\/\S+/g, '').trim();
    const clip = (s: string) => (s.length <= TWEET_LIMIT ? s : `${s.slice(0, TWEET_LIMIT - 1).trimEnd()}…`);
    return {
      tweet: clip(clean(copy.tweet)),
      hilo: copy.hilo.map(clean).filter(Boolean).slice(0, 2).map(clip),
    };
  } catch (error) {
    console.error('[x] no se pudo escribir el tweet con IA:', error instanceof Error ? error.message : String(error));
    return null;
  }
}
