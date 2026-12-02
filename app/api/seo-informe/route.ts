import { latestSeoReport } from '@/lib/services/seo-agent';

/** Último informe del agente SEO (solo lectura, sin datos privados). */
export const dynamic = 'force-dynamic';

export async function GET() {
  const report = await latestSeoReport();
  return Response.json(
    { data: report, error: report ? null : 'Todavía no hay informe', message: null },
    { headers: { 'Cache-Control': 'public, s-maxage=3600' } }
  );
}
