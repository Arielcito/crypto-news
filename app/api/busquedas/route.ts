import { latestSearchResearch } from '@/lib/services/search-research';

/**
 * Última investigación de búsquedas (sugerencias de Google y tendencias de
 * Argentina). Solo lectura: son datos públicos de Google, sin nada privado.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const research = await latestSearchResearch();
  return Response.json(
    { data: research, error: research ? null : 'Todavía no hay investigación', message: null },
    { headers: { 'Cache-Control': 'public, s-maxage=3600' } }
  );
}
