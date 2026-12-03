/**
 * Posteo de Instagram embebido (iframe oficial de Instagram, sin scripts).
 * Se usa en las notas de Franco: cada nota que nace de un posteo lo muestra
 * adentro, como respaldo de que la opinión es suya y para llevar gente a la cuenta.
 */
const IG_POST = /^https?:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel)\/([\w-]+)\/?(?:\?.*)?$/i;

export function instagramEmbedUrl(href: string | undefined): string | null {
  const match = href?.trim().match(IG_POST);
  return match ? `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed/captioned/` : null;
}

export function InstagramEmbed({ src, href }: { src: string; href: string }) {
  return (
    <figure className="not-prose my-8 flex flex-col items-center gap-2">
      <iframe
        src={src}
        title="Posteo de Instagram de Bitcoin Argentina"
        loading="lazy"
        className="w-full max-w-[540px] rounded-lg border bg-white"
        style={{ height: 720 }}
        allowTransparency
      />
      <figcaption className="text-sm text-muted-foreground">
        <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
          Ver el posteo original en Instagram
        </a>
      </figcaption>
    </figure>
  );
}
