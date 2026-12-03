/**
 * Aviso de IA al pie de las notas automáticas. Corto y en positivo, pero claro:
 * Google pide transparencia sobre cómo se hace el contenido, y la Política
 * editorial lo explica en detalle.
 */
export const AI_DISCLOSURE_MARK = 'con herramientas de IA';

export const AI_DISCLOSURE =
  '\n\n*Elaborada por la Redacción de BITCOINARG.news con herramientas de IA, a partir de fuentes verificadas. [Cómo trabajamos](/politica-editorial).*';

/** Aviso viejo (hasta el 2/12/2026), para reemplazarlo en las notas ya publicadas. */
export const OLD_AI_DISCLOSURE =
  /\n*\*Esta nota fue elaborada por la Redacción de BITCOINARG\.news con asistencia de inteligencia artificial[^*]*\*\s*$/;

/** Devuelve el contenido con el aviso actual (reemplaza el viejo o lo agrega). */
export function withAiDisclosure(content: string): string {
  if (content.includes(AI_DISCLOSURE_MARK)) return content;
  if (OLD_AI_DISCLOSURE.test(content)) return content.replace(OLD_AI_DISCLOSURE, AI_DISCLOSURE);
  return content.trimEnd() + AI_DISCLOSURE;
}
