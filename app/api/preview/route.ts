import { draftMode } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { checkAdminSession } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

/**
 * Vista previa de borradores para el panel: un admin entra acá, se activa el
 * modo vista previa (draftMode) y se lo manda a la nota. Así las páginas
 * públicas pueden quedar cacheadas y los borradores se ven solo en preview.
 * ?path=/categoria/slug   ·   ?salir=1 desactiva el modo.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  if (url.searchParams.get('salir')) {
    draftMode().disable();
    return NextResponse.redirect(new URL('/', url));
  }
  if (!(await checkAdminSession())) {
    return NextResponse.redirect(new URL('/admin/login', url));
  }
  const path = url.searchParams.get('path') ?? '/';
  // Solo rutas internas del sitio.
  const safePath = path.startsWith('/') && !path.startsWith('//') ? path : '/';
  draftMode().enable();
  return NextResponse.redirect(new URL(safePath, url));
}
