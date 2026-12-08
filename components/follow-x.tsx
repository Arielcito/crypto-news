import { FaXTwitter } from "react-icons/fa6";

/**
 * Llamado a seguir @BitcoinArgOK al final de cada nota: los lectores de la web
 * son el público más fácil de sumar en X. El link usa el intent de X, que abre
 * el botón de seguir directo (en la app si está instalada).
 */
export function FollowX() {
  return (
    <aside className="not-prose my-8 flex flex-col gap-4 rounded-xl border border-[#F7931A]/50 bg-[#F7931A]/5 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-base font-semibold">Las noticias cripto al minuto, en X</p>
        <p className="text-sm text-muted-foreground">
          Seguí a @BitcoinArgOK: cada noticia importante apenas sale, con el dato y el contexto.
        </p>
      </div>
      <a
        href="https://x.com/intent/follow?screen_name=BitcoinArgOK"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 no-underline items-center justify-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
      >
        <FaXTwitter aria-hidden className="h-4 w-4" />
        Seguir en X
      </a>
    </aside>
  );
}
