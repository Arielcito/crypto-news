import type { Metadata } from "next";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
import { FollowX } from "@/components/follow-x";
import { JsonLd } from "@/components/json-ld";
import { CnvNotice, QuotesByKind, RelatedLinks, StatCards } from "@/components/live-quotes";
import { arDate, arTime, fetchQuotes, pct, pesos, summarize } from "@/lib/criptoya";
import {
  absoluteUrl,
  breadcrumbSchema,
  faqPageSchema,
  getSiteIdentity,
  webPageSchema,
} from "@/lib/seo";

// Se cachea y se regenera cada 120 s (antes se armaba en cada visita).
export const revalidate = 120;

const PATH = "/precio-bitcoin";
/** Los datos de CriptoYa se guardan 5 minutos para no consultar en cada visita. */
const REVALIDATE = 300;

const FAQ = [
  {
    question: "¿Cuánto vale un bitcoin hoy en pesos?",
    answer:
      "Depende del exchange: cada plataforma tiene su propio precio y sus comisiones. La tabla muestra cuánto pagás y cuánto recibís por 1 bitcoin en los principales exchanges que operan en Argentina, actualizado cada pocos minutos.",
  },
  {
    question: "¿Se puede comprar menos de un bitcoin?",
    answer:
      "Sí. Un bitcoin se divide en 100 millones de partes, llamadas satoshis, así que podés comprar fracciones desde montos chicos en pesos.",
  },
  {
    question: "¿Por qué el precio de bitcoin en pesos es distinto en cada exchange?",
    answer:
      "Cada exchange tiene su oferta y demanda, sus comisiones y sus medios de pago. Además, el precio en pesos depende del tipo de cambio que use cada plataforma.",
  },
  {
    question: "¿Cómo sé si un exchange es seguro?",
    answer:
      "En Argentina, los proveedores de servicios de activos virtuales (PSAV) tienen que estar registrados ante la Comisión Nacional de Valores (CNV). Antes de operar, verificá que el exchange figure en ese registro.",
  },
];

/** Precio promedio de 1 BTC en pesos y en dólares (vía USDT). null si CriptoYa no responde. */
async function livePrices() {
  const [quotes, usdt] = await Promise.all([
    fetchQuotes("btc", 0.01, REVALIDATE).catch(() => []),
    fetchQuotes("usdt", 100, REVALIDATE).catch(() => []),
  ]);
  const s = quotes.length >= 3 ? summarize(quotes) : null;
  const usdtAvg = usdt.length >= 3 ? summarize(usdt).avgBuy : null;
  return { quotes, s, usdtAvg, usdPrice: s && usdtAvg ? s.avgBuy / usdtAvg : null };
}

const usd = (n: number) => `US$${Math.round(n).toLocaleString("es-AR")}`;

export async function generateMetadata(): Promise<Metadata> {
  const identity = getSiteIdentity();
  // La gente busca "precio del bitcoin", "valor del bitcoin", "cuánto vale un bitcoin":
  // el título responde en dólares y en pesos, y la descripción lleva el número del momento.
  const title = "Precio del bitcoin hoy: cuánto vale en dólares y pesos argentinos";
  const { s, usdPrice } = await livePrices();
  const description =
    s && usdPrice
      ? `Un bitcoin vale hoy ${usd(usdPrice)} y ${pesos(s.avgBuy, 0)} en promedio en los exchanges argentinos. Precio de compra y venta en Belo, Lemon, Ripio, Binance y más, actualizado cada pocos minutos.`
      : "Cuánto vale un bitcoin hoy en dólares y en pesos: precio de compra y venta con comisiones en Belo, Lemon, Ripio, Binance y más exchanges argentinos, actualizado cada pocos minutos.";
  return {
    title,
    description,
    alternates: { canonical: PATH },
    openGraph: {
      type: "website",
      url: absoluteUrl(PATH),
      title,
      description,
      siteName: identity.name,
      locale: identity.locale,
    },
    twitter: { card: "summary_large_image", title, description, site: identity.twitterHandle },
  };
}

export default async function PrecioBitcoinPage() {
  const url = absoluteUrl(PATH);
  const { quotes, s, usdtAvg, usdPrice } = await livePrices();
  const now = new Date();
  const hasData = quotes.length >= 3;
  // Las cotizaciones vienen ordenadas de más barata a más cara.
  const bestWallet = quotes.find((q) => q.kind === "billetera");

  // Preguntas con el número del momento arriba de las generales: son las búsquedas con más impresiones.
  const faq = [
    ...(s && usdPrice
      ? [
          {
            question: "¿Cuánto vale un bitcoin hoy en dólares?",
            answer: `Hoy un bitcoin vale alrededor de ${usd(usdPrice)}, según el precio promedio en pesos de ${quotes.length} exchanges argentinos convertido al dólar cripto (USDT). El valor cambia minuto a minuto.`,
          },
          {
            question: "¿Cuánto sale 1 bitcoin en Argentina?",
            answer: `Comprar 1 bitcoin cuesta hoy en promedio ${pesos(s.avgBuy, 0)} con comisiones. El exchange más barato es ${s.cheapest.exchange} (${pesos(s.cheapest.buy, 0)}). No hace falta comprar uno entero: se puede comprar una fracción desde montos chicos.`,
          },
        ]
      : []),
    ...FAQ,
  ];
  const cards = s
    ? [
        { label: "Bitcoin (promedio)", value: pesos(s.avgBuy, 0), note: `${quotes.length} plataformas` },
        ...(usdtAvg ? [{ label: "En dólares cripto", value: usd(s.avgBuy / usdtAvg), note: "precio en pesos ÷ USDT" }] : []),
        { label: "Más barato", value: pesos(s.cheapest.buy, 0), note: s.cheapest.exchange },
        { label: "Mejor venta", value: pesos(s.bestSell.sell, 0), note: s.bestSell.exchange },
      ]
    : [];

  return (
    <Section>
      <JsonLd
        data={webPageSchema({
          url,
          headline: "Precio del bitcoin hoy en dólares y pesos",
          description: "Precio de bitcoin en pesos en los exchanges y billeteras argentinas, actualizado cada pocos minutos.",
        })}
        id="ld-webpage"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", url: absoluteUrl("/") },
          { name: "Precio de bitcoin hoy", url },
        ])}
        id="ld-breadcrumb"
      />
      <JsonLd data={faqPageSchema(faq)!} id="ld-faq" />

      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Precio de bitcoin hoy", href: PATH },
          ]}
        />

        <Prose>
          <h1>Precio del bitcoin hoy en dólares y pesos</h1>
          {s ? (
            <p className="lead">
              {usdPrice && (
                <>
                  Un bitcoin vale hoy <strong>{usd(usdPrice)}</strong>.{" "}
                </>
              )}
              En pesos cuesta en promedio <strong>{pesos(s.avgBuy, 0)}</strong> en{" "}
              {quotes.length} exchanges y billeteras argentinas. El más barato para comprar es{" "}
              <strong>{s.cheapest.exchange}</strong> ({pesos(s.cheapest.buy, 0)}) y el que más paga
              al vender es <strong>{s.bestSell.exchange}</strong> ({pesos(s.bestSell.sell, 0)}). Entre
              el más barato y el más caro hay {pct(s.gap)} de diferencia.
              {bestWallet && (
                <>
                  {" "}Entre las billeteras, la más barata para comprar es{" "}
                  <strong>{bestWallet.exchange}</strong> ({pesos(bestWallet.buy, 0)}).
                </>
              )}
            </p>
          ) : (
            <p className="lead">
              No pudimos obtener las cotizaciones en este momento. Volvé a cargar la página en unos minutos.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Actualizado el {arDate(now)} a las {arTime(now)} (hora argentina). Precios finales con
            comisiones para una operación de 0,01 BTC, expresados por 1 BTC.
          </p>
        </Prose>

        {s && <StatCards items={cards} />}
        {hasData && <QuotesByKind quotes={quotes} unit="BTC" />}

        <Prose>
          <CnvNotice />

          <h2>Cómo leer la tabla</h2>
          <ul>
            <li>
              <strong>Comprás a:</strong> lo que pagás en pesos por 1 bitcoin, con comisiones.
            </li>
            <li>
              <strong>Vendés a:</strong> lo que recibís en pesos por 1 bitcoin que vendés.
            </li>
            <li>
              <strong>Diferencia:</strong> cuánto perdés si comprás y vendés en el mismo momento.
              Cuanto más baja, mejor.
            </li>
          </ul>

          <h2>Preguntas frecuentes</h2>
          {faq.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}

          <FollowX />

          <h2>Seguí leyendo</h2>
          <RelatedLinks
            links={[
              { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
              { href: "/guias/que-es-blockchain-como-funciona", label: "Qué es blockchain y cómo funciona" },
              { href: "/guias/halving-bitcoin-que-es-proximo", label: "Halving de Bitcoin: cuándo es el próximo" },
              { href: "/guias/lightning-network-que-es-como-usarla", label: "Lightning Network: pagos con bitcoin rápidos y baratos" },
              { href: "/guias/mineria-de-bitcoin-como-funciona", label: "Minería de Bitcoin: cómo funciona y si conviene en Argentina" },
              { href: "/guias/que-es-ethereum-como-funciona", label: "Qué es Ethereum y en qué se diferencia de Bitcoin" },
              { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina paso a paso" },
              { href: "/guias/como-vender-bitcoin-y-pasar-a-pesos", label: "Cómo vender bitcoin y pasar a pesos" },
              { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Billetera de bitcoin: cómo guardarlo seguro" },
              { href: "/guias/como-declarar-cripto-arca", label: "Cómo declarar cripto ante ARCA" },
              { href: "/dolar-cripto", label: "Dólar cripto hoy: precio del USDT en pesos" },
              { href: "/categories/bitcoin", label: "Noticias sobre Bitcoin" },
              { href: "/categories/regulacion", label: "Regulación cripto en Argentina" },
            ]}
          />
        </Prose>
      </Container>
    </Section>
  );
}
