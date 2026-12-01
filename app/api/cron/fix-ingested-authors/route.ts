import { NextRequest, NextResponse } from 'next/server';
import { fixIngestedAuthors } from '@/lib/services/fix-ingested-authors';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function authorize(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

/**
 * Corre a mano la corrección de autoría de las notas automáticas
 * (la ingesta horaria también la corre). `?dryRun=1` solo cuenta.
 */
export async function GET(request: NextRequest) {
  if (!authorize(request)) {
    return NextResponse.json(
      { data: null, error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }
  try {
    const dryRun = request.nextUrl.searchParams.get('dryRun') === '1';
    const result = await fixIngestedAuthors({ dryRun });
    if (!result) {
      return NextResponse.json(
        { data: null, error: 'Not found', message: 'No existe el autor redaccion-bitcoinarg' },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: { dryRun, ...result }, error: null, message: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[fix-ingested-authors] Error:', message);
    return NextResponse.json({ data: null, error: 'Internal server error', message }, { status: 500 });
  }
}
