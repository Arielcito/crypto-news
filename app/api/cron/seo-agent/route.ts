import { NextRequest, NextResponse } from 'next/server';
import { runSeoAgent } from '@/lib/services/seo-agent';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function authorize(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

/** Agente SEO diario: lo llama el cron de Vercel una vez por día. */
export async function GET(request: NextRequest) {
  if (!authorize(request)) {
    return NextResponse.json(
      { data: null, error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }
  try {
    const result = await runSeoAgent();
    console.log('[seo-agent]', JSON.stringify(result));
    return NextResponse.json({ data: result, error: null, message: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[seo-agent] Error:', message);
    return NextResponse.json(
      { data: null, error: 'Internal server error', message: `Falló el agente SEO: ${message}` },
      { status: 500 }
    );
  }
}
