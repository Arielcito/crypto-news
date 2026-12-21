import { NextRequest, NextResponse } from 'next/server';
import { runIngest } from '@/lib/services/news-ingest';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

// Errores de la API de Claude que no se arreglan solos (saldo agotado, clave
// inválida o sin permiso). Llegan nota por nota dentro del resumen, así que sin
// este control la ruta respondía 200 y el workflow quedaba en verde: del 16 al
// 21/12/2026 no salió ninguna nota y nadie se enteró.
const API_BLOQUEADA =
  /credit balance is too low|authentication_error|invalid x-api-key|permission_error/i;

function authorize(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

/**
 * La llama cada hora `.github/workflows/ingest-news.yml`: el plan Hobby de
 * Vercel solo admite crons diarios. Un 500 hace fallar el workflow, y GitHub
 * avisa por mail.
 */
export async function GET(request: NextRequest) {
  console.log('[GET] /api/cron/ingest-news - Request received');

  if (!authorize(request)) {
    return NextResponse.json(
      { data: null, error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  try {
    const summary = await runIngest();
    const bloqueo = JSON.stringify(summary).match(API_BLOQUEADA)?.[0];
    if (bloqueo) {
      // 500 para que falle el workflow y GitHub avise por mail; el resumen va igual.
      console.error('[GET] /api/cron/ingest-news - API de Claude bloqueada:', bloqueo);
      return NextResponse.json(
        {
          data: summary,
          error: 'Claude API blocked',
          message: `La API de Claude rechaza los pedidos (${bloqueo}): no se publican notas ni tweets hasta recargar saldo o revisar la clave.`,
        },
        { status: 500 }
      );
    }
    return NextResponse.json({ data: summary, error: null, message: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[GET] /api/cron/ingest-news - Error:', message);
    return NextResponse.json(
      { data: null, error: 'Internal server error', message: `Falló la ingesta: ${message}` },
      { status: 500 }
    );
  }
}
