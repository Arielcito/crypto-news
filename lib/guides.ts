/**
 * Guías permanentes (evergreen). Contenido fijo en Markdown, revisado a mano
 * con fuentes oficiales. Cuando cambie una norma, actualizá el texto y la
 * fecha de `updated`.
 */

export type Guide = {
  slug: string;
  title: string;
  /** Título corto para menús y listados. */
  shortTitle: string;
  description: string;
  /** Fecha de la última revisión, formato AAAA-MM-DD. */
  updated: string;
  body: string;
  faq: { question: string; answer: string }[];
  related: { href: string; label: string }[];
};

const CNV_REGISTRO_URL =
  "https://www.cnv.gov.ar/SitioWeb/ProveedoresServiciosActivosVirtuales/RegistrosPSAV";
const CNV_PSAV_URL =
  "https://www.argentina.gob.ar/cnv/registro-de-proveedores-de-servicios-de-activos-virtuales";
const ARCA_GANANCIAS_URL =
  "https://www.arca.gob.ar/economia-digital/criptoactivos/impuesto-a-las-ganancias.asp";
const ARCA_BIENES_URL =
  "https://www.afip.gob.ar/economia-digital/criptoactivos/impuesto-sobre-los-bienes-personales.asp";

const DYOR =
  "*Esta guía es informativa y no es asesoramiento financiero, legal ni impositivo. Investigá por tu cuenta (DYOR) y, si tenés dudas sobre tu caso, consultá con un profesional.*";

export const GUIDES: Guide[] = [
  {
    slug: "como-comprar-bitcoin-en-argentina",
    title: "Cómo comprar bitcoin en Argentina: guía paso a paso",
    shortTitle: "Cómo comprar bitcoin",
    description:
      "Cómo comprar bitcoin en Argentina con pesos: qué plataforma elegir, cómo verificar que esté registrada en la CNV, cuánto cuesta y cómo guardarlo de forma segura.",
    updated: "2026-12-01",
    body: `Comprar bitcoin en Argentina hoy lleva pocos minutos: abrís una cuenta en una plataforma registrada, cargás pesos por transferencia y comprás. Lo importante está en los detalles: elegir dónde, cuánto pagás de verdad y dónde lo guardás después.

## ¿Dónde se puede comprar bitcoin en Argentina?

Hay tres tipos de plataformas:

- **Billeteras** (apps pensadas para el día a día): son las más simples para empezar. Cargás pesos y comprás con un par de toques.
- **Exchanges**: tienen más monedas, gráficos y tipos de orden. Convienen si vas a operar seguido.
- **P2P** (de persona a persona): comprás directamente a otro usuario y la plataforma hace de intermediaria. Suelen tener buenos precios, pero exigen más atención.

En nuestra página de [precio de bitcoin en pesos](/precio-bitcoin) comparás en vivo cuánto cuesta en cada una, con comisiones incluidas.

## ¿Cómo sé si una plataforma es confiable?

En Argentina, las empresas que compran, venden, transfieren o custodian criptomonedas para terceros tienen que estar inscriptas como **Proveedores de Servicios de Activos Virtuales (PSAV)** ante la Comisión Nacional de Valores (CNV). Antes de cargar plata, buscá la plataforma en el [registro oficial de PSAV de la CNV](${CNV_REGISTRO_URL}).

Estar registrado no garantiza que no pierdas plata con el precio de bitcoin, pero sí significa que la empresa está identificada y sujeta a las reglas de la CNV. Te lo explicamos en detalle en la guía sobre [exchanges y billeteras registrados en la CNV](/guias/exchanges-registrados-cnv).

## Paso a paso para comprar bitcoin con pesos

1. **Elegí la plataforma** y verificá que figure en el registro de la CNV.
2. **Creá la cuenta** y validá tu identidad (DNI y una selfie). Es obligatorio por las normas contra el lavado de dinero.
3. **Cargá pesos** por transferencia desde tu cuenta bancaria o billetera virtual a tu nombre.
4. **Comprá bitcoin**. Podés comprar fracciones: no hace falta comprar un bitcoin entero.
5. **Activá la seguridad**: verificación en dos pasos (2FA) con una app de autenticación, no por SMS.

## ¿Cuánto cuesta comprar bitcoin?

El precio final depende de tres cosas: la cotización de bitcoin en dólares, el tipo de cambio implícito de la plataforma y sus comisiones. Por eso el mismo bitcoin puede costar distinto en cada app. Mirá siempre el **precio final** que te muestran antes de confirmar, y compará con la [tabla en vivo](/precio-bitcoin).

Muchos compran primero USDT (el [dólar cripto](/dolar-cripto); te explicamos [cómo comprarlo](/guias/como-comprar-usdt-en-argentina)) y después cambian a bitcoin. A veces sale más barato, a veces no: depende del momento y de la plataforma.

## ¿Dónde guardo mi bitcoin después de comprarlo?

- **En la plataforma (custodia):** es lo más cómodo. La empresa guarda tus bitcoin por vos. Si la plataforma tiene un problema, tus fondos también.
- **En una billetera propia (autocustodia):** vos tenés las claves. Es más seguro frente a quiebras o bloqueos, pero si perdés las 12 o 24 palabras de recuperación, perdés el acceso para siempre.

Una regla simple: lo que usás para operar, en la plataforma; el ahorro de largo plazo, en una billetera propia.

## Errores comunes que conviene evitar

- Comprar por recomendaciones de desconocidos en redes o grupos de WhatsApp y Telegram.
- Mandar plata a "asesores" que prometen ganancias fijas. Nadie puede prometer eso con bitcoin.
- Compartir las palabras de recuperación con alguien. Ninguna empresa seria te las va a pedir.
- Olvidarse de los impuestos: vender con ganancia y tener cripto al 31 de diciembre puede generar obligaciones. Lo explicamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca).

${DYOR}`,
    faq: [
      {
        question: "¿Es legal comprar bitcoin en Argentina?",
        answer:
          "Sí. Comprar y tener bitcoin es legal. Las empresas que ofrecen estos servicios tienen que estar registradas como PSAV ante la CNV.",
      },
      {
        question: "¿Cuánto es lo mínimo para comprar bitcoin?",
        answer:
          "Depende de la plataforma, pero en general se puede empezar con montos chicos, porque bitcoin se divide en fracciones muy pequeñas llamadas satoshis.",
      },
      {
        question: "¿Conviene comprar bitcoin con pesos o con dólares?",
        answer:
          "Depende del tipo de cambio implícito de cada plataforma en ese momento. Compará el precio final en pesos y en USDT antes de decidir.",
      },
    ],
    related: [
      { href: "/precio-bitcoin", label: "Precio de bitcoin hoy en pesos" },
      { href: "/dolar-cripto", label: "Dólar cripto hoy" },
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges y billeteras registrados en la CNV" },
    ],
  },
  {
    slug: "como-comprar-usdt-en-argentina",
    title: "Cómo comprar USDT en Argentina: qué es el dólar cripto y dónde conviene",
    shortTitle: "Cómo comprar USDT",
    description:
      "Qué es USDT, por qué en Argentina se lo llama dólar cripto, cómo comprarlo con pesos, qué red elegir para enviarlo y qué riesgos tiene.",
    updated: "2026-12-01",
    body: `USDT es la forma más usada en Argentina de tener dólares digitales: se compra con pesos desde el celular, en cualquier momento y sin límite de cupo. Antes de comprar conviene entender qué es, cuánto cuesta de verdad y dónde guardarlo.

## ¿Qué es USDT?

USDT (Tether) es una **stablecoin**: una criptomoneda diseñada para valer siempre un dólar estadounidense. La emite la empresa Tether, que dice respaldar cada USDT con reservas en dólares y otros activos. No sube ni baja como bitcoin: su precio en dólares se mantiene estable.

## ¿Por qué se le dice "dólar cripto"?

Porque en Argentina el precio de USDT en pesos funciona como un tipo de cambio más, como el oficial, el MEP o el blue. Ese precio cambia todo el tiempo y es distinto en cada plataforma. Lo seguís en vivo en nuestra página de [dólar cripto hoy](/dolar-cripto).

## Paso a paso para comprar USDT con pesos

1. **Elegí una plataforma registrada** como PSAV ante la CNV. Te explicamos [cómo verificarlo](/guias/exchanges-registrados-cnv).
2. **Creá la cuenta y validá tu identidad** con DNI y selfie.
3. **Transferí pesos** desde una cuenta a tu nombre.
4. **Comprá USDT**. Fijate el precio final, con comisiones incluidas, antes de confirmar.

En la [tabla en vivo](/dolar-cripto) separamos billeteras, exchanges y P2P, y mostramos el precio de compra y de venta de cada una.

## ¿Qué conviene mirar además del precio?

- **La diferencia entre compra y venta (spread):** si comprás y vendés enseguida en la misma plataforma, eso es lo que perdés.
- **El costo de retirar:** cada plataforma cobra distinto por mandar USDT a otra billetera.
- **Los límites:** algunas apps fijan montos máximos por día o por mes.

## ¿Qué red elijo para enviar USDT?

USDT circula en varias blockchains (Tron, Ethereum y otras). Cuando lo mandás de una billetera a otra, **las dos tienen que usar la misma red**. Si la elegís mal, podés perder los fondos.

Antes de enviar un monto grande, mandá primero uno chico de prueba. Y revisá la comisión de la red: según cuál uses, puede costar desde centavos hasta varios dólares.

## ¿Qué riesgos tiene USDT?

- **No es un depósito bancario.** No tiene garantía de depósitos ni seguro.
- **Depende de un emisor.** Su valor se apoya en que Tether mantenga sus reservas. Tether además puede congelar direcciones.
- **Riesgo de plataforma.** Si lo dejás en un exchange, dependés de que esa empresa funcione bien.

## ¿Tengo que declarar mis USDT?

Sí. Para ARCA, USDT es un criptoactivo como cualquier otro: lo que tenés al 31 de diciembre entra en Bienes Personales y, si lo vendés con ganancia, puede pagar Ganancias. Lo explicamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca).

${DYOR}`,
    faq: [
      {
        question: "¿Es lo mismo USDT que un dólar?",
        answer:
          "Está diseñado para valer un dólar, pero no es un billete ni un depósito en un banco: es un token que emite una empresa privada, Tether.",
      },
      {
        question: "¿Dónde está más barato el dólar cripto?",
        answer:
          "Cambia minuto a minuto y según la plataforma. En la página de dólar cripto de BitcoinArg comparás el precio de compra y venta de cada una en vivo.",
      },
      {
        question: "¿Qué pasa si envío USDT por la red equivocada?",
        answer:
          "Los fondos pueden perderse o quedar en una dirección a la que no tenés acceso. Por eso conviene revisar la red y mandar primero un monto de prueba.",
      },
    ],
    related: [
      { href: "/dolar-cripto", label: "Dólar cripto hoy" },
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges y billeteras registrados en la CNV" },
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
    ],
  },
  {
    slug: "exchanges-registrados-cnv",
    title: "Exchanges y billeteras registrados en la CNV: cómo verificar un PSAV",
    shortTitle: "Exchanges registrados en la CNV",
    description:
      "Qué es un PSAV, por qué los exchanges y billeteras cripto tienen que estar registrados en la CNV y cómo verificar en el registro oficial si una plataforma está inscripta.",
    updated: "2026-12-01",
    body: `Antes de cargar un solo peso en una app cripto, hay una verificación que lleva un minuto y puede ahorrarte un disgusto: fijarte si la empresa está inscripta en el registro de PSAV de la Comisión Nacional de Valores (CNV).

## ¿Qué es un PSAV?

PSAV significa **Proveedor de Servicios de Activos Virtuales**. La figura la creó la Ley 27.739 en 2024, que designó a la CNV como autoridad de registro y control. La CNV abrió el registro con la Resolución General 994 y después fijó las reglas de funcionamiento con la RG 1058/2025. En octubre de 2026, la RG 1172/2026 reemplazó y unificó todo ese régimen.

Son PSAV, entre otros, quienes ofrecen a terceros alguno de estos servicios:

- Cambiar criptomonedas por pesos u otras monedas, y al revés.
- Cambiar una criptomoneda por otra.
- Transferir criptomonedas.
- Custodiar o administrar criptomonedas de clientes.
- Servicios vinculados a la oferta o venta de criptoactivos.

Las billeteras de autocustodia (donde las claves son solo tuyas) y los protocolos descentralizados sin una empresa identificable que los controle quedan afuera del registro.

## ¿Cómo verifico si un exchange está registrado?

1. Entrá al [registro oficial de PSAV de la CNV](${CNV_REGISTRO_URL}).
2. Buscá la plataforma por su **razón social**, que no siempre coincide con el nombre comercial de la app. La razón social suele figurar en los términos y condiciones o al pie de la web.
3. Revisá en qué categorías está inscripta y que el registro esté vigente.

Los PSAV inscriptos tienen que mostrar en su publicidad una leyenda con su número de inscripción en el registro de la CNV. Si una app no la muestra, es una buena razón para revisar.

## ¿Qué cambia si la plataforma está registrada?

Un PSAV inscripto tiene que cumplir, entre otras cosas, con:

- **Separar tus activos de los suyos.** Las criptomonedas y los pesos de los clientes no se pueden mezclar con los de la empresa.
- **Reglas de seguridad informática y custodia.**
- **Informar a la CNV** de forma periódica sobre clientes, operaciones y activos en custodia.
- **Prevención del lavado de dinero**, por eso te piden validar tu identidad.

Ojo: la CNV regula a las **empresas**, no a las criptomonedas. Que un exchange esté registrado no significa que lo que vende sea una buena inversión ni que su precio vaya a subir.

## Señales de alerta

- Te piden mandar plata a una cuenta a nombre de una persona y no de la empresa.
- Prometen rendimientos fijos o "garantizados".
- La empresa no aparece en el registro, ni con el nombre comercial ni con la razón social.
- Figura en las [alertas al inversor de la CNV](https://www.argentina.gob.ar/cnv).

## Dónde comparar precios

Una vez que elegiste plataformas registradas, compará cuánto cuesta el USDT y el bitcoin en cada una en nuestras páginas en vivo de [dólar cripto](/dolar-cripto) y [precio de bitcoin](/precio-bitcoin).

Más información oficial en la [página del registro de PSAV](${CNV_PSAV_URL}).

${DYOR}`,
    faq: [
      {
        question: "¿Qué pasa si un exchange no está registrado en la CNV?",
        answer:
          "Si presta servicios a usuarios en Argentina sin estar inscripto, no cumple con la ley. Además, no está obligado a seguir las reglas de la CNV sobre custodia y separación de fondos, así que tu riesgo es mayor.",
      },
      {
        question: "¿La CNV garantiza mi plata si el exchange quiebra?",
        answer:
          "No. El registro exige reglas de custodia y separación de activos, pero no es un seguro ni una garantía de depósitos.",
      },
      {
        question: "¿Una billetera de autocustodia tiene que estar registrada?",
        answer:
          "No. Las billeteras donde solo vos tenés las claves quedan excluidas del registro de PSAV.",
      },
    ],
    related: [
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
      { href: "/dolar-cripto", label: "Dólar cripto hoy" },
      { href: "/categories/regulacion", label: "Noticias sobre regulación cripto" },
    ],
  },
  {
    slug: "como-declarar-cripto-arca",
    title: "Cómo declarar criptomonedas ante ARCA: Ganancias y Bienes Personales",
    shortTitle: "Cómo declarar cripto ante ARCA",
    description:
      "Qué impuestos pagan las criptomonedas en Argentina: Ganancias por vender con ganancia (5% o 15%) y Bienes Personales por la tenencia al 31 de diciembre. Cómo y cuándo declarar ante ARCA.",
    updated: "2026-12-01",
    body: `Tener bitcoin o USDT no te obliga a pagar Ganancias. Venderlos con ganancia sí puede, y lo que tenés al 31 de diciembre puede entrar en Bienes Personales. Esto es lo que dice ARCA (ex AFIP) para las personas humanas.

## ¿Qué impuestos pagan las criptomonedas en Argentina?

Para una persona humana, los dos impuestos principales son:

- **Impuesto a las Ganancias**: sobre la ganancia cuando vendés o cambiás cripto.
- **Impuesto sobre los Bienes Personales**: sobre lo que tenés al 31 de diciembre de cada año.

Además, los exchanges registrados informan a ARCA los saldos y operaciones de sus clientes. Eso no reemplaza tu declaración: la obligación de declarar es tuya.

## ¿Cuánto se paga de Ganancias por vender cripto?

Según [ARCA](${ARCA_GANANCIAS_URL}), la ganancia por vender criptomonedas es renta de segunda categoría y, si es de **fuente argentina**, paga el impuesto cedular:

- **5%** si la venta es en pesos sin cláusula de ajuste.
- **15%** si la venta es en moneda extranjera.

Si la ganancia es de **fuente extranjera** (por ejemplo, vendiste en un exchange del exterior), la alícuota es del **15% en todos los casos**.

La base es la diferencia entre lo que cobraste y lo que te costó, restando comisiones y gastos. Para la renta de fuente argentina además podés restar una deducción especial, que se actualiza cada año.

## ¿Qué pasa si vendí con pérdida?

Las pérdidas por cripto solo se pueden compensar con ganancias futuras de operaciones con cripto, no con otros ingresos. Se pueden usar en el mismo año o en los cinco siguientes. Si la pérdida es de fuente extranjera, solo compensa ganancias de fuente extranjera.

## ¿Se paga por el staking o los rendimientos?

Sí. Los rendimientos que te pagan por depositar cripto en un exchange o en protocolos DeFi están gravados, y las personas humanas los declaran en el año en que los cobran o acreditan. La recompensa por minería también está gravada.

## ¿Cómo se declara la cripto en Bienes Personales?

ARCA considera que las criptomonedas están alcanzadas por Bienes Personales. Si tus bienes al 31 de diciembre superan el mínimo no imponible del año, tenés que declararlas desde el servicio con clave fiscal **"Bienes Personales web"**, eligiendo el tipo de bien *"Monedas digitales, monedas virtuales, criptoactivos o similares"*. Más detalles en la [página de ARCA sobre Bienes Personales](${ARCA_BIENES_URL}).

El mínimo no imponible y las alícuotas cambian todos los años, así que revisá los valores vigentes en ARCA antes de presentar.

## ¿Cuándo se presenta?

Ganancias y Bienes Personales de las personas humanas se presentan una vez por año, en general a mediados del año siguiente (junio), según el calendario de vencimientos que publica ARCA por número de CUIT.

## Consejos prácticos

- **Guardá el historial** de compras y ventas de cada plataforma: lo vas a necesitar para calcular el costo.
- **Anotá el precio en pesos** de cada compra en el momento en que la hiciste.
- **Si operás mucho o en exchanges del exterior**, conviene que lo vea un contador.

${DYOR}`,
    faq: [
      {
        question: "¿Tengo que pagar impuestos por tener bitcoin?",
        answer:
          "Por tenerlo no pagás Ganancias. Pero la tenencia al 31 de diciembre puede quedar alcanzada por Bienes Personales si tu patrimonio supera el mínimo no imponible.",
      },
      {
        question: "¿Cuánto es el impuesto a las ganancias por vender criptomonedas?",
        answer:
          "Para personas humanas y renta de fuente argentina, ARCA indica 5% si la venta es en pesos sin cláusula de ajuste y 15% si es en moneda extranjera. Para fuente extranjera es 15% en todos los casos.",
      },
      {
        question: "¿ARCA sabe cuánta cripto tengo?",
        answer:
          "Los exchanges que operan en Argentina informan a ARCA los datos de sus clientes. Igual, la obligación de declarar es de cada contribuyente.",
      },
    ],
    related: [
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges y billeteras registrados en la CNV" },
      { href: "/categories/regulacion", label: "Noticias sobre regulación cripto" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
