import Link from "next/link";
import type { Quote, QuoteKind } from "@/lib/criptoya";
import { KIND_LABELS, pesos, pct } from "@/lib/criptoya";

const KIND_HELP: Record<QuoteKind, string> = {
  billetera: "Apps y billeteras donde comprás y vendés al instante desde el celular.",
  exchange: "Plataformas con libro de órdenes: suelen tener mejor precio, pero hay que operar en el mercado.",
  p2p: "Operás con otra persona dentro de la plataforma. Precio competitivo, pero depende de la contraparte.",
};

/** Una tabla por tipo de plataforma: billeteras, exchanges y P2P. */
export function QuotesByKind({ quotes, unit }: { quotes: Quote[]; unit: string }) {
  const kinds: QuoteKind[] = ["billetera", "exchange", "p2p"];
  return (
    <div className="space-y-8">
      {kinds.map((kind) => {
        const group = quotes.filter((q) => q.kind === kind);
        if (group.length === 0) return null;
        return (
          <section key={kind} className="space-y-3">
            <div>
              <h2 className="text-xl font-bold">{KIND_LABELS[kind]}</h2>
              <p className="text-sm text-muted-foreground">{KIND_HELP[kind]}</p>
            </div>
            <QuotesTable quotes={group} unit={unit} />
          </section>
        );
      })}
    </div>
  );
}

/** Tabla de cotizaciones por exchange, de más barato a más caro para comprar. */
export function QuotesTable({ quotes, unit }: { quotes: Quote[]; unit: string }) {
  const bestSell = Math.max(...quotes.map((q) => q.sell));
  return (
    <div className="not-prose overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left">
          <tr>
            <th className="px-4 py-3 font-semibold">Plataforma</th>
            <th className="px-4 py-3 text-right font-semibold">Comprás 1 {unit} a</th>
            <th className="px-4 py-3 text-right font-semibold">Vendés 1 {unit} a</th>
            <th className="px-4 py-3 text-right font-semibold">Diferencia</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((q, i) => (
            <tr key={q.id} className="border-t">
              <td className="px-4 py-3 font-medium">
                {q.exchange}
                {i === 0 && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    más barato
                  </span>
                )}
                {q.sell === bestSell && (
                  <span className="ml-2 rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-700 dark:text-green-400">
                    mejor venta
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{pesos(q.buy)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{pesos(q.sell)}</td>
              <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                {/* En P2P la venta puede quedar apenas arriba de la compra: no hay pérdida. */}
                {q.buy > q.sell ? pct((q.buy / q.sell - 1) * 100) : "0%"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tarjetas con cifras destacadas. */
export function StatCards({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <div className="not-prose grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.label}</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{item.value}</p>
          {item.note && <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>}
        </div>
      ))}
    </div>
  );
}

export function CnvNotice() {
  return (
    <p className="text-sm text-muted-foreground">
      Antes de operar, verificá si el exchange está registrado como proveedor de servicios de
      activos virtuales (PSAV) ante la{" "}
      <a href="https://www.cnv.gov.ar/SitioWeb/ProveedoresServiciosActivosVirtuales/RegistrosPSAV" target="_blank" rel="noopener noreferrer">
        CNV
      </a>{" "}
      (<Link href="/guias/exchanges-registrados-cnv">cómo verificarlo</Link>). <em>Esto no es asesoramiento financiero. Investigá por tu cuenta (DYOR).</em> Datos:{" "}
      <a href="https://criptoya.com" target="_blank" rel="noopener noreferrer">
        CriptoYa
      </a>
      .
    </p>
  );
}

export function RelatedLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul>
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href}>{l.label}</Link>
        </li>
      ))}
    </ul>
  );
}
