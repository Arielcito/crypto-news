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

type Social = { key: "x" | "instagram" | "tiktok" | "youtube" | "telegram" | "web"; label: string; href: string };

type Profile = {
  /** Personas que integran este perfil (para la firma de la Redacción). */
  team?: { name: string; slug: string }[];
  avatar?: string;
  bio?: string;
  jobTitle?: string;
  socials: readonly Social[];
};

/**
 * Perfiles que viven en el código (foto, bio y redes), por slug de autor.
 * Para sumar a alguien del equipo: su foto en public/autores/ y una entrada acá.
 */
const PROFILES: Record<string, Profile> = {
  [HOUSE_AUTHOR_SLUG]: {
    avatar: HOUSE_AUTHOR_AVATAR,
    socials: HOUSE_SOCIALS,
    team: [{ name: "Franco Villabona", slug: "franco-villabona" }],
  },
  "franco-villabona": {
    avatar: "/autores/franco-villabona.jpg",
    jobTitle: "Redactor",
    bio: "Apasionado por las criptomonedas y las finanzas desde hace 4 años. Opera en el mercado cripto y de futuros, y hoy es redactor en BitcoinArg.news.",
    socials: [{ key: "instagram", label: "Instagram", href: "https://www.instagram.com/villabona.fraan" }],
  },
};

export const profileFor = (author: Pick<Author, "slug">): Profile | null => PROFILES[author.slug] ?? null;

/** Completa foto, bio, cargo y redes desde el perfil del código (para la tarjeta y el schema). */
export function withHouseProfile<T extends Author>(author: T): T & { sameAs?: string[] } {
  const profile = profileFor(author);
  if (!profile) return author;
  const isHouse = isHouseAuthor(author);
  return {
    ...author,
    avatar: profile.avatar ?? author.avatar,
    bio: profile.bio ?? author.bio,
    jobTitle: profile.jobTitle ?? author.jobTitle,
    twitter: author.twitter || (isHouse ? HOUSE_SOCIALS[0].href : author.twitter),
    website: author.website || (isHouse ? "https://bitcoinarg.news" : author.website),
    sameAs: profile.socials.filter((s) => s.key !== "web").map((s) => s.href),
  };
}
