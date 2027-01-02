import { getGuide, type Guide } from "@/lib/guides";

/**
 * Elige la guía evergreen que mejor acompaña una nota, por palabras clave del
 * título (pesan triple) y del cuerpo. Las notas son el grueso de las páginas del
 * sitio y hasta ahora solo enlazaban a las guías desde el footer: un enlace
 * contextual desde cada nota reparte autoridad interna hacia las guías y le da
 * al lector el paso siguiente (experimento web-guia-relacionada-notas).
 */
const RULES: { slug: string; pattern: RegExp }[] = [
  { slug: "estafas-cripto-como-detectarlas", pattern: /estafa|fraude|ponzi|piramidal|phishing|hacke[oóa]|scam|estafador/gi },
  { slug: "como-declarar-cripto-arca", pattern: /\bARCA\b|\bAFIP\b|impuesto|ganancias|bienes personales|blanqueo|tributa/gi },
  { slug: "exchanges-registrados-cnv", pattern: /\bCNV\b|\bPSAV\b|Comisión Nacional de Valores/gi },
  { slug: "como-vender-bitcoin-y-pasar-a-pesos", pattern: /pasar a pesos|vender (?:bitcoin|btc|usdt|cripto)|retirar (?:a|al) (?:tu )?banco/gi },
  { slug: "como-enviar-usdt-redes-trc20-bep20-erc20", pattern: /\bTRC-?20\b|\bBEP-?20\b|\bERC-?20\b|red equivocada|envenenamiento de direcciones|address poisoning|enviar (?:usdt|cripto|bitcoin)/gi },
  { slug: "lightning-network-que-es-como-usarla", pattern: /lightning|\bsatoshis\b|\bsats\b|\blnbc|canales? de pago|segunda capa de bitcoin/gi },
  { slug: "que-son-las-stablecoins-usdt-usdc", pattern: /stablecoins?|monedas? estables?|\bUSDC\b|\bDAI\b|\bGENIUS\b|\bMiCA\b|desanclaje|depeg/gi },
  { slug: "como-comprar-usdt-en-argentina", pattern: /\bUSDT\b|tether|dólar cripto|comprar usdt/gi },
  { slug: "que-es-ethereum-como-funciona", pattern: /ethereum|\bETH\b|\bether\b|staking|contratos? inteligentes?|smart contracts?|vitalik/gi },
  { slug: "billetera-bitcoin-como-guardar-cripto", pattern: /billetera|wallet|autocustodia|clave privada|frase de recuperación/gi },
  { slug: "halving-bitcoin-que-es-proximo", pattern: /halving|recompensa por bloque/gi },
  { slug: "mineria-de-bitcoin-como-funciona", pattern: /miner[íi]a (?:de )?(?:bitcoin|btc|cripto)|mineros? (?:de )?(?:bitcoin|btc|cripto)|minar (?:bitcoin|btc|cripto)|hashrate|\bASICs?\b|prueba de trabajo|proof of work/gi },
  { slug: "que-es-blockchain-como-funciona", pattern: /blockchain|cadena de bloques|tokeniza(?:ción|r|do|da)|explorador de bloques|libro contable distribuido/gi },
  { slug: "cobrar-en-cripto-desde-el-exterior-freelancer", pattern: /freelancers?|trabajo remoto|trabajadores? remotos?|cobrar (?:del|desde el) exterior|cobros? (?:del|desde el) exterior|exportaci[óo]n de servicios/gi },
  { slug: "cripto-e-inflacion-argentina", pattern: /inflaci[óo]n|\bIPC\b|poder de compra|reserva de valor/gi },
  { slug: "como-comprar-bitcoin-en-argentina", pattern: /comprar bitcoin|compra de bitcoin|comprar btc/gi },
];

const DEFAULT_SLUG = "que-es-bitcoin-como-funciona";

function count(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}

export function relatedGuideFor(title: string, content: string): Guide | undefined {
  let best = { slug: DEFAULT_SLUG, score: 0 };
  for (const rule of RULES) {
    const score = count(title, rule.pattern) * 3 + count(content, rule.pattern);
    if (score > best.score) best = { slug: rule.slug, score };
  }
  // Una sola mención suelta en el cuerpo no alcanza para desviar de la guía general.
  return getGuide(best.score >= 2 ? best.slug : DEFAULT_SLUG);
}
