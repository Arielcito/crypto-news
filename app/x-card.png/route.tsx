import { ImageResponse } from 'next/og';
import { prisma } from '@/lib/prisma';

/**
 * Placa de cada nota para X, con la misma identidad que los carruseles de
 * @bitcoin_argentina en Instagram: foto de fondo oscurecida, logo, etiqueta
 * naranja de sección y titular de portada grande. PostProxy la descarga como
 * imagen del tweet, por eso la URL termina en .png.
 *
 *   /x-card.png?id=<postId>&t=<titular de portada>&k=<etiqueta>
 *
 * El fondo sale de la portada de la nota (no de la query) para que esta ruta no
 * sirva para descargar URLs arbitrarias.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SIZE = 1080;
const ORANGE = '#F7931A';

async function toDataUrl(url: string, maxBytes = 6_000_000): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const type = response.headers.get('content-type') ?? '';
    if (!response.ok || !type.startsWith('image/') || type.includes('svg')) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > maxBytes) return null;
    return `data:${type};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

// Inter en negrita para el titular; si Google Fonts no responde se usa la fuente por defecto.
async function loadFont(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30' },
        signal: AbortSignal.timeout(5000),
      })
    ).text();
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    return await (await fetch(src, { signal: AbortSignal.timeout(5000) })).arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  const title = (searchParams.get('t') ?? '').slice(0, 110);
  const kicker = (searchParams.get('k') ?? '').slice(0, 40).toUpperCase();

  const post = Number.isInteger(id) && id > 0
    ? await prisma.post.findUnique({ where: { id }, select: { title: true, featuredMedia: true, date: true } }).catch(() => null)
    : null;
  const headline = title || post?.title || 'Bitcoin Argentina';

  const [background, logo, bold, medium] = await Promise.all([
    post?.featuredMedia ? toDataUrl(post.featuredMedia) : Promise.resolve(null),
    toDataUrl(`${origin}/bitcoinarg/logo.png`),
    loadFont(800),
    loadFont(500),
  ]);

  const date = (post?.date ?? new Date()).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires',
  });
  const fontSize = headline.length > 80 ? 64 : headline.length > 55 ? 74 : 84;

  const fonts = [
    ...(bold ? [{ name: 'Inter', data: bold, weight: 800 as const, style: 'normal' as const }] : []),
    ...(medium ? [{ name: 'Inter', data: medium, weight: 500 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: '#0d0d0d',
          ...(fonts.length ? { fontFamily: 'Inter' } : {}),
          border: `6px solid ${ORANGE}`,
        }}
      >
        {background && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={background}
            alt=""
            width={SIZE}
            height={SIZE}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.85) 62%, rgba(0,0,0,0.97) 100%)',
          }}
        />
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            height: '100%',
            padding: '56px 64px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" width={76} height={76} style={{ borderRadius: 999 }} />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 18 }}>
              <div style={{ color: 'white', fontSize: 32, fontWeight: 800 }}>Bitcoin Argentina</div>
              <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 24, fontWeight: 500 }}>@BitcoinArgOK</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {kicker && (
              <div style={{ display: 'flex' }}>
                <div
                  style={{
                    backgroundColor: ORANGE,
                    color: '#111',
                    fontSize: 26,
                    fontWeight: 800,
                    padding: '10px 24px',
                    borderRadius: 999,
                    letterSpacing: 1,
                  }}
                >
                  {kicker}
                </div>
              </div>
            )}
            <div
              style={{
                color: 'white',
                fontSize,
                fontWeight: 800,
                lineHeight: 1.1,
                marginTop: 26,
                letterSpacing: -1,
              }}
            >
              {headline}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 40,
                paddingTop: 22,
                borderTop: '2px solid rgba(255,255,255,0.25)',
                color: 'rgba(255,255,255,0.8)',
                fontSize: 26,
                fontWeight: 500,
              }}
            >
              <div>{date}</div>
              <div style={{ color: ORANGE, fontWeight: 800 }}>bitcoinarg.news</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: SIZE,
      height: SIZE,
      fonts: fonts.length ? fonts : undefined,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
    },
  );
}
