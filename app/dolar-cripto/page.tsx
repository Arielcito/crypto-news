import type { Metadata } from "next";

import { Section, Container, Prose } from "@/components/craft";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { CnvNotice, QuotesByKind, QuotesTable, RelatedLinks, StatCards } from "@/components/live-quotes";
import { arDate, arTime, fetchDollars, fetchQuotes, fetchUsdcQuotes, pct, pesos, summarize } from "@/lib/criptoya";
import {
  absoluteUrl,
  breadcrumbSchema,
  faqPageSchema,
  getSiteIdentity,
  webPageSchema,
} from "@/lib/seo";

// Se cachea y se regenera cada 120 s (antes se armaba en cada visita).
export const revalidate = 120;

const PATH = "/dolar-cripto";
/** Los datos de CriptoYa se guardan 5 minutos para no consultar en cada visita. */
const REVALIDATE = 300;

const FAQ = [
  {
    question: "¿Qué es el dólar cripto?",
    answer:
      "Es el precio en pesos de las stablecoins atadas al dólar, como USDT o USDC, en los exchanges y billeteras que operan en Argentina. Cada stablecoin busca valer 1 dólar estadounidense, así que su precio en pesos funciona como otra cotización del dólar.",
  },
  {
    question: "¿Por qué el precio del USDT cambia entre exchanges?",
    answer:
      "Cada exchange tiene su propia oferta y demanda, sus comisiones y sus medios de pago. Por eso el mismo USDT puede costar distinto en cada plataforma. La tabla muestra el precio final con comisiones para una operación de 100 USDT.",
  },
  {
    question: "¿Qué diferencia hay entre el dólar cripto y el dólar MEP?",
    answer:
      "El dólar MEP surge de comprar y vender bonos en el mercado de capitales, y el dólar cripto de comprar stablecoins en exchanges. Suelen cotizar cerca, pero la diferencia cambia según el momento y las regulaciones.",
  },
  {
    question: "¿Cómo sé si un exchange es seguro?",
    answer:
      "En Argentina, los proveedores de servicios de activos virtuales (PSAV) tienen que estar registrados ante la Comisión Nacional de Valores (CNV). Antes de operar, verificá que el exchange figure en ese registro.",
  },
  {
    question: "¿Cada cuánto se actualiza esta página?",
    answer:
      "Los precios se actualizan cada pocos minutos con datos públicos de CriptoYa. La hora de la última actualización figura arriba de la tabla.",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  const identity = getSiteIdentity();
  const title = "Dólar cripto hoy: precio del USDT en pesos en cada exchange";
  const description =
    "Cotización del dólar cripto hoy en Argentina: cuánto cuesta el USDT en pesos en Belo, Lemon, Ripio, Binance y más, con comisiones. Comparación con el dólar MEP y el blue.";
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

export default async function DolarCriptoPage() {
  const url = absoluteUrl(PATH);
  const [quotes, dollars, usdc] = await Promise.all([
    fetchQuotes("usdt", 100, REVALIDATE).catch(() => []),
    fetchDollars(REVALIDATE),
    fetchUsdcQuotes(100, REVALIDATE).catch(() => []),
  ]);
  const now = new Date();
  const hasData = quotes.length >= 3;
  const s = hasData ? summarize(quotes) : null;
  // Las cotizaciones vienen ordenadas de más barata a más cara.
  const bestWallet = quotes.find((q) => q.kind === "billetera");

  const cards = s
    ? [
        { label: "Dólar cripto (promedio)", value: pesos(s.avgBuy), note: `${quotes.length} plataformas` },
        ...(dollars.mep
          ? [{ label: "Dólar MEP", value: pesos(dollars.mep), note: `cripto ${s.avgBuy >= dollars.mep ? "+" : ""}${pct((s.avgBuy / dollars.mep - 1) * 100)}` }]
          : []),
        ...(dollars.blue ? [{ label: "Dólar blue", value: pesos(dollars.blue) }] : []),
        ...(dollars.oficial ? [{ label: "Dólar oficial", value: pesos(dollars.oficial) }] : []),
        ...(dollars.ccl ? [{ label: "Dólar CCL", value: pesos(dollars.ccl) }] : []),
        ...(dollars.tarjeta ? [{ label: "Dólar tarjeta", value: pesos(dollars.tarjeta) }] : []),
      ]
    : [];

  return (
    <Section>
      <JsonLd
        data={webPageSchema({
          url,
          headline: "Dólar cripto hoy en Argentina",
          description: "Precio del USDT en pesos en los exchanges y billeteras argentinas, actualizado cada pocos minutos.",
        })}
        id="ld-webpage"
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", url: absoluteUrl("/") },
          { name: "Dólar cripto hoy", url },
        ])}
        id="ld-breadcrumb"
      />
      <JsonLd data={faqPageSchema(FAQ)!} id="ld-faq" />

      <Container className="space-y-8">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Dólar cripto hoy", href: PATH },
          ]}
        />

        <Prose>
          <h1>Dólar cripto hoy en Argentina</h1>
          {s ? (
            <p className="lead">
              El USDT se compra hoy a un promedio de <strong>{pesos(s.avgBuy)}</strong> en{" "}
              {quotes.length} exchanges y billeteras argentinas. El más barato para comprar es{" "}
              <strong>{s.cheapest.exchange}</strong> ({pesos(s.cheapest.buy)}) y el que más paga al
              vender es <strong>{s.bestSell.exchange}</strong> ({pesos(s.bestSell.sell)}). Entre el más
              barato y el más caro hay {pct(s.gap)} de diferencia.
              {bestWallet && (
                <>
                  {" "}Entre las billeteras, la más barata para comprar es{" "}
                  <strong>{bestWallet.exchange}</strong> ({pesos(bestWallet.buy)}).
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
            comisiones para una operación de 100 USDT.
          </p>
        </Prose>

        {s && <StatCards items={cards} />}
        {hasData && <QuotesByKind quotes={quotes} unit="USDT" />}

        {usdc.length > 0 && (
          <section className="space-y-3" id="dolar-digital-usdc">
            <div>
              <h2 className="text-xl font-bold">Dólar digital (USDC): ARQ y otras plataformas</h2>
              <p className="text-sm text-muted-foreground">
                USDC es otra stablecoin atada al dólar, emitida por Circle. Billeteras como ARQ
                (ex DolarApp) operan con USDC o equivalentes 1 a 1 en vez de USDT.
              </p>
            </div>
            <QuotesTable quotes={usdc} unit="USDC" />
          </section>
        )}

        <Prose>
          <CnvNotice />

          <h2>Cómo leer la tabla</h2>
          <ul>
            <li>
              <strong>Comprás a:</strong> lo que pagás en pesos por cada USDT, con comisiones.
            </li>
            <li>
              <strong>Vendés a:</strong> lo que recibís en pesos por cada USDT que vendés.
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
              { href: "/guias/como-comprar-usdt-en-argentina", label: "Cómo comprar USDT en Argentina" },
              { href: "/guias/que-son-las-stablecoins-usdt-usdc", label: "Qué son las stablecoins: USDT, USDC y DAI" },
              { href: "/guias/cripto-e-inflacion-argentina", label: "Cripto e inflación: qué protege y cómo medirlo" },
              { href: "/guias/cobrar-en-cripto-desde-el-exterior-freelancer", label: "Cobrar en cripto desde el exterior siendo freelancer" },
              { href: "/guias/como-vender-bitcoin-y-pasar-a-pesos", label: "Cómo vender USDT o bitcoin y pasar a pesos" },
              { href: "/guias/como-enviar-usdt-redes-trc20-bep20-erc20", label: "Cómo enviar USDT sin perderlo: TRC20, BEP20 y ERC20" },
              { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
              { href: "/precio-bitcoin", label: "Precio de bitcoin hoy en pesos" },
              { href: "/categories/stablecoins", label: "Noticias sobre stablecoins" },
              { href: "/categories/regulacion", label: "Regulación cripto en Argentina" },
            ]}
          />
        </Prose>
      </Container>
    </Section>
  );
}
