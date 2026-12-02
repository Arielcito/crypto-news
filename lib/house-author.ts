import type { Author } from "@/types/author";

/**
 * Perfil de la Redacción (autor de las notas del equipo y de las automáticas).
 * El logo y las redes viven acá y no en la base, así se cambian con un deploy.
 */
export const HOUSE_AUTHOR_SLUG = "redaccion-bitcoinarg";

export const HOUSE_AUTHOR_AVATAR = "/bitcoinarg/redaccion.png";

export const HOUSE_SOCIALS = [
  { key: "x", label: "X", href: "https://x.com/BitcoinArgOK" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/bitcoin_argentina" },
  { key: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@bitcoin_argentina" },
  { key: "youtube", label: "YouTube", href: "https://youtube.com/@bitcoinargentinaoficial" },
  { key: "telegram", label: "Telegram", href: "https://t.me/bitcoinargentinacomunidad" },
  { key: "web", label: "Sitio web", href: "https://bitcoinarg.news" },
] as const;

export const isHouseAuthor = (author: Pick<Author, "slug">) => author.slug === HOUSE_AUTHOR_SLUG;

/** Completa logo y redes de la Redacción (para la tarjeta y el schema del autor). */
export function withHouseProfile<T extends Author>(author: T): T {
  if (!isHouseAuthor(author)) return author;
  return {
    ...author,
    avatar: author.avatar || HOUSE_AUTHOR_AVATAR,
    twitter: author.twitter || HOUSE_SOCIALS[0].href,
    website: author.website || "https://bitcoinarg.news",
  };
}
