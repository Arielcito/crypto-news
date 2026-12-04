import { latestXLearning } from '@/lib/services/x-learning';

/** Último resumen de rendimiento de @BitcoinArgOK en X (métricas públicas de tweets públicos). */
export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await latestXLearning();
  return Response.json(
    { data, error: data ? null : 'Todavía no hay datos', message: null },
    { headers: { 'Cache-Control': 'public, s-maxage=3600' } },
  );
}
