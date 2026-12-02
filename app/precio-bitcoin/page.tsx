import type { Metadata } from "next";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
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

export async function generateMetadata(): Promise<Metadata> {
  const identity = getSiteIdentity();
  const title = "Precio de bitcoin hoy en pesos argentinos, exchange por exchange";
  const description =
    "Cuánto vale bitcoin hoy en pesos en los exchanges y billeteras argentinas: precio de compra y venta con comisiones en Belo, Lemon, Ripio, Binance y más, y su valor en dólares.";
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
  const [quotes, usdt] = await Promise.all([
    fetchQuotes("btc", 0.01, REVALIDATE).catch(() => []),
    fetchQuotes("usdt", 100, REVALIDATE).catch(() => []),
  ]);
  const now = new Date();
  const hasData = quotes.length >= 3;
  const s = hasData ? summarize(quotes) : null;
  // Las cotizaciones vienen ordenadas de más barata a más cara.
  const bestWallet = quotes.find((q) => q.kind === "billetera");

  const usdtAvg = usdt.length >= 3 ? summarize(usdt).avgBuy : null;
  const usd = (n: number) => `US$${Math.round(n).toLocaleString("es-AR")}`;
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
          headline: "Precio de bitcoin hoy en pesos",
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
      <JsonLd data={faqPageSchema(FAQ)!} id="ld-faq" />

      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Precio de bitcoin hoy", href: PATH },
          ]}
        />

        <Prose>
          <h1>Precio de bitcoin hoy en pesos</h1>
          {s ? (
            <p className="lead">
              Un bitcoin cuesta hoy en promedio <strong>{pesos(s.avgBuy, 0)}</strong> en{" "}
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
          {FAQ.map((f) => (
            <div key={f.question}>
              <h3>{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}

          <h2>Seguí leyendo</h2>
          <RelatedLinks
            links={[
              { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina paso a paso" },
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
