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

const CNV_URL = "https://www.argentina.gob.ar/cnv";
const UFECI_URL = "https://www.mpf.gob.ar/ufeci/";
const INDEC_URL = "https://www.indec.gob.ar/";
const BCRA_URL = "https://www.bcra.gob.ar/";

const BITCOIN_WHITEPAPER_URL = "https://bitcoin.org/bitcoin.pdf";
const LIGHTNING_PAPER_URL = "https://lightning.network/lightning-network-paper.pdf";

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

Una regla simple: lo que usás para operar, en la plataforma; el ahorro de largo plazo, en una billetera propia (te explicamos [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto)). Y cuando necesites los pesos, te explicamos [cómo vender bitcoin y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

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
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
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

USDT (Tether) es una **stablecoin** ([qué son las stablecoins](/guias/que-son-las-stablecoins-usdt-usdc)): una criptomoneda diseñada para valer siempre un dólar estadounidense. La emite la empresa Tether, que dice respaldar cada USDT con reservas en dólares y otros activos. No sube ni baja como bitcoin: su precio en dólares se mantiene estable.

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

Si después querés volver a pesos, mirá [cómo vender USDT y retirar a tu banco](/guias/como-vender-bitcoin-y-pasar-a-pesos).

## ¿Qué red elijo para enviar USDT?

USDT circula en varias blockchains (Tron, [Ethereum](/guias/que-es-ethereum-como-funciona) y otras). Cuando lo mandás de una billetera a otra, **las dos tienen que usar la misma red**. Si la elegís mal, podés perder los fondos.

Antes de enviar un monto grande, mandá primero uno chico de prueba. Y revisá la comisión de la red: según cuál uses, puede costar desde centavos hasta varios dólares. Las diferencias entre TRC20, BEP20 y ERC20, el memo y qué hacer si te equivocaste están en [cómo enviar USDT sin perderlo](/guias/como-enviar-usdt-redes-trc20-bep20-erc20).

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
      { href: "/guias/que-son-las-stablecoins-usdt-usdc", label: "Qué son las stablecoins: USDT, USDC y DAI" },
      { href: "/guias/como-enviar-usdt-redes-trc20-bep20-erc20", label: "Cómo enviar USDT: redes TRC20, BEP20 y ERC20" },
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
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Cómo detectar estafas con criptomonedas" },
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Billetera de bitcoin: cómo guardar tus cripto" },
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
  {
    slug: "como-vender-bitcoin-y-pasar-a-pesos",
    title: "Cómo vender bitcoin o USDT y pasar cripto a pesos en Argentina",
    shortTitle: "Cómo pasar cripto a pesos",
    description:
      "Cómo vender bitcoin o USDT y retirar pesos a tu cuenta bancaria en Argentina: billetera, exchange o P2P, cuánto cuesta de verdad, cuánto tarda, cómo evitar estafas y qué hay que declarar ante ARCA.",
    updated: "2026-12-17",
    body: `Comprar cripto es la parte fácil. La duda aparece cuando necesitás los pesos: para pagar algo, para cubrir un gasto o porque querés tomar ganancia. Pasar bitcoin o USDT a pesos y tenerlos en tu cuenta bancaria se resuelve en minutos si sabés por dónde hacerlo, cuánto te cobran y qué datos tienen que coincidir.

## Las tres formas de pasar cripto a pesos

En Argentina hay tres caminos principales. Los tres terminan igual: pesos en una cuenta bancaria o billetera virtual **a tu nombre**.

- **Vender en una billetera o exchange y retirar por transferencia.** Vendés tu bitcoin o USDT dentro de la plataforma, los pesos quedan en tu saldo y los retirás a tu CBU o CVU. Es el camino más simple y el más usado.
- **Vender por P2P (de persona a persona).** Publicás o tomás una oferta, otra persona te transfiere los pesos a tu cuenta y la plataforma libera la cripto cuando confirmás que recibiste la plata. Suele dar mejor precio, pero exige más atención.
- **Cambiar a otra moneda antes de vender.** Por ejemplo, pasar de bitcoin a USDT y después de USDT a pesos. A veces conviene porque el par USDT/pesos tiene más liquidez; a veces sumar un paso solo suma comisiones.

Si tu cripto está en una billetera propia (autocustodia), primero tenés que enviarla a la plataforma donde vas a vender. Revisá que la dirección y la red sean las correctas y, si es un monto grande, mandá antes una prueba chica.

## Paso a paso: vender en una plataforma y retirar a tu banco

1. **Elegí una plataforma registrada** como Proveedor de Servicios de Activos Virtuales (PSAV) ante la CNV. Te explicamos [cómo verificarlo](/guias/exchanges-registrados-cnv).
2. **Tené la cuenta verificada.** Para retirar pesos, la plataforma te va a pedir la validación de identidad completa (DNI y selfie). Hacela antes de necesitar la plata, no el día que la necesitás.
3. **Cargá tu CBU o CVU.** Tiene que ser de una cuenta a tu nombre, con el mismo CUIT o CUIL que la cuenta de la plataforma. Si no coincide, el retiro se rechaza o se demora.
4. **Vendé la cripto.** Mirá el precio final en pesos, con comisiones, antes de confirmar. En una venta grande, una orden límite te protege de un mal precio en un mercado con poca liquidez.
5. **Pedí el retiro.** En muchas plataformas las transferencias en pesos llegan en minutos, pero puede haber demoras en horarios bancarios, fines de semana o cuando la plataforma revisa el movimiento.

## ¿Cuánto te queda de verdad?

El precio que ves en los titulares no es el que cobrás. Al vender intervienen tres costos:

- **El precio de venta de la plataforma.** Cada app paga distinto por el mismo bitcoin o USDT. La diferencia entre el precio de compra y el de venta (el *spread*) es parte de lo que la plataforma gana.
- **La comisión por operar.** Algunas la muestran aparte; otras la incluyen en el precio.
- **El costo de retirar o de enviar.** Retirar pesos suele ser gratis o barato, pero mover cripto desde otra billetera hasta la plataforma tiene una comisión de red que pagás vos.

Por eso conviene comparar el **precio de venta** antes de elegir dónde vender. En las páginas de [dólar cripto hoy](/dolar-cripto) y [precio de bitcoin en pesos](/precio-bitcoin) ves en vivo cuánto paga cada plataforma, con el precio de compra y de venta por separado.

## Cómo vender por P2P sin que te estafen

El P2P puede pagar mejor, pero es donde aparecen la mayoría de los problemas. Algunas reglas básicas:

- **Liberá la cripto solo cuando veas la plata acreditada en tu cuenta.** No alcanza con un comprobante, una captura ni un mensaje: entrá a tu home banking y verificá el saldo.
- **El titular de la transferencia tiene que coincidir** con el nombre verificado del comprador en la plataforma. Si te paga un tercero, no liberes y abrí un reclamo: es una señal típica de fraude.
- **No salgas del chat de la plataforma.** Si te piden seguir por WhatsApp o Telegram, desconfiá. Fuera de la plataforma perdés la protección del depósito en garantía (*escrow*).
- **Preferí contrapartes con historial**: muchas operaciones completadas y buen porcentaje de cumplimiento.

## Errores comunes al pasar cripto a pesos

- **Usar la cuenta de otra persona.** Retirar a la cuenta de un familiar o amigo puede trabar el retiro y complicarte frente al banco.
- **Enviar por la red equivocada.** Si mandás USDT o bitcoin a la plataforma por una red que no acepta, podés perder los fondos.
- **Vender todo de golpe en un momento de poca liquidez.** En montos grandes, el precio puede moverse mientras vendés. Dividir la venta o usar una orden límite ayuda.
- **No guardar los comprobantes.** El historial de la venta te va a servir para calcular la ganancia y para justificar el origen de los fondos si el banco te lo pide.

## ¿El banco me puede preguntar de dónde viene la plata?

Sí. Los bancos y las billeteras virtuales tienen que conocer a sus clientes y controlar movimientos que no coinciden con su perfil, por las normas de prevención de lavado de dinero que fija la Unidad de Información Financiera (UIF). Si recibís un monto grande desde un exchange, te pueden pedir documentación. El historial de compras y ventas de la plataforma y tus declaraciones impositivas son la mejor respuesta.

## ¿Tengo que pagar impuestos al vender cripto?

Vender cripto con ganancia puede pagar Impuesto a las Ganancias, y lo que tengas al 31 de diciembre (en cripto o en pesos) puede entrar en Bienes Personales. La venta en sí es el momento en que se calcula la ganancia: lo que cobraste menos lo que te costó. Las alícuotas y cómo se declara están en la [página de ARCA sobre criptoactivos](${ARCA_GANANCIAS_URL}), y te lo explicamos con ejemplos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca).

## Antes de vender, una pregunta

¿Necesitás pesos o necesitás dólares? Si lo que buscás es salir de la volatilidad de bitcoin pero no gastar, pasar a USDT puede bastar. Si necesitás pagar algo en pesos, vender directo y retirar suele ser lo más simple. Elegí según para qué vas a usar la plata, no según el titular del día.

${DYOR}`,
    faq: [
      {
        question: "¿Cuánto tarda en llegar la plata al banco cuando vendo cripto?",
        answer:
          "Depende de la plataforma. En muchas, la transferencia en pesos llega en minutos, pero puede demorarse en fines de semana, feriados o cuando la plataforma revisa el retiro.",
      },
      {
        question: "¿Puedo retirar los pesos a la cuenta de otra persona?",
        answer:
          "En general no. Las plataformas registradas solo permiten retirar a una cuenta bancaria o billetera virtual a nombre del mismo titular, con el mismo CUIT o CUIL.",
      },
      {
        question: "¿Conviene vender bitcoin directo a pesos o pasar antes por USDT?",
        answer:
          "Depende del precio de venta y de las comisiones de cada plataforma en ese momento. Compará el resultado final en pesos de los dos caminos antes de decidir: un paso extra puede sumar costos.",
      },
      {
        question: "¿Vender cripto por P2P es seguro?",
        answer:
          "Puede serlo si operás dentro de la plataforma, liberás la cripto solo cuando ves los pesos acreditados en tu cuenta y verificás que quien paga sea el mismo titular verificado.",
      },
    ],
    related: [
      { href: "/dolar-cripto", label: "Dólar cripto hoy: precio de compra y venta" },
      { href: "/guias/como-declarar-cripto-arca", label: "Cómo declarar cripto ante ARCA" },
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges y billeteras registrados en la CNV" },
    ],
  },
  {
    slug: "billetera-bitcoin-como-guardar-cripto",
    title: "Billetera de bitcoin: cómo guardar tus cripto de forma segura",
    shortTitle: "Cómo guardar tus cripto",
    description:
      "Qué es una billetera de bitcoin, diferencia entre dejar la cripto en un exchange o tener tus propias claves, billeteras de celular y físicas, cómo cuidar las 12 o 24 palabras y cómo evitar las estafas más comunes en Argentina.",
    updated: "2026-12-18",
    body: `Comprar bitcoin o USDT es el primer paso; el segundo, y el que más se descuida, es decidir dónde queda guardado. La mayoría de las pérdidas de cripto no vienen de que el precio baje, sino de claves perdidas, celulares robados, estafas y plataformas que cierran. Esta guía explica qué es una billetera, qué opciones hay y cómo elegir según cuánto tenés y para qué lo usás.

## ¿Qué es una billetera de bitcoin?

Una billetera (o *wallet*) no "contiene" bitcoin. Los bitcoin están registrados en la cadena de bloques, que es pública. Lo que guarda la billetera son las **claves privadas**: la información que te permite firmar y mover esos fondos. Quien tiene las claves, controla la cripto. Por eso en el ambiente se repite una frase: *"not your keys, not your coins"* (si no son tus claves, no son tus monedas).

Casi todas las billeteras modernas te muestran esas claves como una **frase de recuperación** de 12 o 24 palabras. Con esa frase podés recuperar tus fondos en otro celular o en otra billetera compatible si perdés el dispositivo. Y cualquiera que la consiga puede vaciarte la billetera sin necesitar tu celular ni tu contraseña.

## Custodia o autocustodia: la decisión principal

Hay dos formas de tener cripto, y la diferencia es quién tiene las claves.

- **Custodia (la cripto queda en la plataforma).** Es lo que pasa cuando comprás en un exchange o una billetera virtual y dejás el saldo ahí. La empresa guarda las claves por vos. Es cómodo: si olvidás la contraseña, la recuperás con tu DNI, y podés vender y retirar pesos en minutos. La contracara es que dependés de la empresa: si quiebra, la hackean, te bloquea la cuenta o deja de operar en el país, tus fondos quedan atrapados.
- **Autocustodia (vos tenés las claves).** Instalás una billetera propia, anotás la frase de recuperación y pasás tu cripto ahí. Nadie te la puede congelar ni bloquear. La contracara es que no hay a quién reclamar: si perdés la frase, o si alguien te la roba, no hay soporte técnico que lo resuelva.

Si vas a dejar la cripto en una plataforma, que sea una inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) ante la CNV. Lo podés consultar en el [registro oficial de la CNV](${CNV_REGISTRO_URL}) y te explicamos cómo hacerlo en la guía de [exchanges y billeteras registrados en la CNV](/guias/exchanges-registrados-cnv). El registro no es un seguro contra pérdidas, pero sí significa que la empresa está identificada y sujeta a reglas.

## Tipos de billetera propia

- **Billeteras de celular o de computadora (*hot wallets*).** Son apps gratuitas que generan tus claves en el dispositivo. Son prácticas para montos chicos y para el uso diario. Su punto débil es que el dispositivo está conectado a internet: un virus, una app falsa o un celular robado y desbloqueado pueden comprometerlas.
- **Billeteras físicas (*hardware wallets*).** Son dispositivos del tamaño de un pendrive que guardan las claves fuera de internet y firman las operaciones adentro del aparato. Aunque tu computadora tenga un virus, para mover fondos hace falta confirmar en el dispositivo. Tienen un costo, por lo que suelen convenir cuando el monto ahorrado justifica ese gasto.
- **Multifirma (*multisig*).** Para mover los fondos hacen falta varias claves (por ejemplo, 2 de 3) guardadas en lugares distintos. Es la opción más robusta para montos grandes, pero también la más compleja de configurar y de heredar.

Una regla práctica: lo que usás para operar o pagar puede quedar en la plataforma o en una billetera de celular; el ahorro de largo plazo conviene tenerlo en autocustodia, idealmente en una billetera física.

## Cómo cuidar la frase de recuperación

La frase de 12 o 24 palabras es la parte más importante. Algunas reglas que conviene seguir:

1. **Anotala en papel (o grabala en metal), nunca en digital.** Nada de capturas de pantalla, fotos, notas del celular, mails a vos mismo ni archivos en la nube. Si tu cuenta de Google o tu celular se ven comprometidos, la frase se va con ellos.
2. **Guardala en un lugar seguro y privado**, protegido de la humedad y del fuego. Hay quienes guardan dos copias en lugares distintos.
3. **No se la des a nadie.** Ninguna empresa seria, ningún "soporte técnico" y ningún exchange te la va a pedir. Quien te la pide te quiere robar.
4. **Verificá que la anotaste bien.** Muchas billeteras te piden confirmar algunas palabras al crearla. Antes de mandar un monto importante, probá recuperar la billetera con la frase o mandá primero una cantidad chica.
5. **Pensá en la herencia.** Si te pasa algo, ¿alguien de confianza sabría cómo acceder? Dejar instrucciones claras (sin escribir la frase en el mismo papel) evita que esos fondos se pierdan para siempre.

## Cómo enviar y recibir sin perder fondos

- **Revisá la red.** USDT, por ejemplo, existe en varias redes. Si la plataforma de destino no acepta la red que elegiste, podés perder los fondos. Bitcoin también tiene variantes, como la red Lightning para pagos chicos y rápidos.
- **Copiá la dirección completa y comprobá el principio y el final** después de pegarla. Hay programas maliciosos que reemplazan la dirección copiada por otra.
- **Mandá una prueba chica** cuando uses una dirección por primera vez, sobre todo con montos grandes.
- **Recordá que las operaciones no se pueden revertir.** No hay contracargo: si mandás a la dirección equivocada, no hay a quién reclamar.

## Las estafas más comunes

- **Falso soporte técnico.** Alguien te escribe por redes, WhatsApp o Telegram después de que preguntaste algo en público y te pide la frase "para recuperar tu cuenta" o te manda un enlace.
- **Apps y sitios falsos.** Billeteras clonadas en tiendas de apps o anuncios que llevan a páginas que imitan a un exchange. Descargá solo desde el sitio oficial del proyecto y revisá la dirección web.
- **Promesas de ganancia fija.** Inversiones que "duplican" tu bitcoin, bots que garantizan ganancias o "asesores" que piden que les mandes la cripto. Nadie puede garantizar rendimientos con un activo volátil.
- **Regalos y sorteos.** "Mandá 0,01 bitcoin y te devolvemos el doble" es siempre una estafa, aunque use la cara de una persona famosa.

Si te contactan en nombre de una plataforma, chequeá en el [sitio de la CNV](${CNV_PSAV_URL}) que esté registrada y contactá vos a la empresa por sus canales oficiales.

## ¿Y los impuestos?

Que la cripto esté en una billetera propia no cambia las obligaciones: la tenencia al 31 de diciembre puede entrar en Bienes Personales y las ventas con ganancia, en el Impuesto a las Ganancias. Guardá el historial de compras y envíos, porque lo vas a necesitar para calcular. Lo detallamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca), con los criterios de la [página oficial de ARCA](${ARCA_BIENES_URL}).

## Resumen

Si recién empezás, una plataforma registrada en la CNV con verificación en dos pasos (2FA) por app de autenticación es un punto de partida razonable. A medida que el monto crece, pasar el ahorro a autocustodia te quita el riesgo de la plataforma, a cambio de asumir vos la responsabilidad de las claves. Cuando necesites los pesos, te explicamos [cómo vender bitcoin y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

${DYOR}`,
    faq: [
      {
        question: "¿Es seguro dejar mis bitcoin en un exchange?",
        answer:
          "Es cómodo, pero dependés de la empresa: si quiebra, la hackean o te bloquea la cuenta, tus fondos quedan atrapados. Si los dejás ahí, elegí una plataforma registrada como PSAV en la CNV y activá la verificación en dos pasos.",
      },
      {
        question: "¿Qué pasa si pierdo el celular donde tenía la billetera?",
        answer:
          "Si tenés anotada la frase de recuperación de 12 o 24 palabras, podés restaurar la billetera en otro dispositivo y recuperar los fondos. Si no la tenés, los fondos se pierden. Si temés que alguien vea la frase, mové los fondos a una billetera nueva.",
      },
      {
        question: "¿Conviene comprar una billetera física (hardware wallet)?",
        answer:
          "Suele convenir cuando el monto que ahorrás en cripto justifica su costo. Para montos chicos o de uso diario, una billetera de celular o una plataforma registrada puede alcanzar.",
      },
      {
        question: "¿Alguien de soporte me puede pedir la frase de recuperación?",
        answer:
          "No. Ninguna empresa seria pide la frase de recuperación. Quien te la pide busca robarte los fondos.",
      },
      {
        question: "¿Tengo que declarar la cripto que tengo en una billetera propia?",
        answer:
          "Sí. Las obligaciones impositivas no dependen de dónde esté guardada la cripto. La tenencia al 31 de diciembre y las ventas con ganancia pueden tener que declararse ante ARCA.",
      },
    ],
    related: [
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Cómo detectar estafas con criptomonedas" },
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges y billeteras registrados en la CNV" },
      { href: "/guias/como-vender-bitcoin-y-pasar-a-pesos", label: "Cómo pasar cripto a pesos" },
    ],
  },
  {
    slug: "que-es-bitcoin-como-funciona",
    title: "Qué es Bitcoin y cómo funciona, explicado simple",
    shortTitle: "Qué es Bitcoin",
    description:
      "Qué es Bitcoin, quién lo creó, cómo funcionan la cadena de bloques, la minería y el halving, por qué hay solo 21 millones, qué es un satoshi y cuál es su situación legal en Argentina, explicado sin tecnicismos.",
    updated: "2026-12-20",
    body: `Bitcoin es dinero digital que funciona sin un banco central, sin una empresa detrás y sin necesidad de pedirle permiso a nadie para mandarlo o recibirlo. Desde 2009 funciona las 24 horas, todos los días, y hoy se compra y se vende en todo el mundo, Argentina incluida. Esta guía explica qué es, cómo funciona por dentro y qué tenés que saber antes de tener tu primer satoshi, sin tecnicismos.

## ¿Qué es Bitcoin?

Bitcoin es dos cosas a la vez. Es una **red**: miles de computadoras en todo el mundo que se ponen de acuerdo, siguiendo reglas públicas, sobre quién tiene cuánto. Y es una **moneda**, el bitcoin (BTC), que es lo que se mueve dentro de esa red.

Lo novedoso es que nadie está a cargo. No hay una oficina central que lleve las cuentas: cada participante tiene una copia del registro completo y las reglas están en un software de código abierto que cualquiera puede revisar. Para cambiar esas reglas hace falta que la mayoría de quienes usan la red acepte el cambio, algo que en la práctica pasa muy rara vez.

## ¿Quién creó Bitcoin?

Bitcoin lo presentó en octubre de 2008 una persona o un grupo que firmó como **Satoshi Nakamoto**, con un documento de nueve páginas conocido como el [*white paper* de Bitcoin](${BITCOIN_WHITEPAPER_URL}). La red arrancó en enero de 2009. Satoshi dejó de participar públicamente pocos años después y su identidad nunca se confirmó. Que no haya un creador visible es parte del diseño: no hay un dueño al que presionar, demandar o comprar.

## Cómo funciona: la cadena de bloques

Cada vez que alguien manda bitcoin, la operación se difunde a la red. Las operaciones se agrupan en **bloques**, y cada bloque nuevo queda encadenado al anterior. Por eso se habla de **cadena de bloques** o *blockchain*: un libro contable público donde se ve cada movimiento desde 2009. Cómo funciona por dentro (hash, nodos y consenso) lo explicamos en [qué es blockchain](/guias/que-es-blockchain-como-funciona).

Ese registro es público, pero no muestra nombres: muestra **direcciones**, que son cadenas de letras y números. Por eso se dice que Bitcoin es *seudónimo*, no anónimo. Si una dirección queda asociada a tu identidad (por ejemplo, porque retiraste desde un exchange donde te registraste con DNI), se puede seguir el rastro de esos fondos.

Lo que impide que alguien gaste dos veces el mismo bitcoin o falsifique saldos es que cada nodo de la red verifica cada operación con las reglas comunes. Una operación que no cumple las reglas se rechaza, sin importar quién la mande.

## ¿Qué es la minería?

Los **mineros** son quienes arman los bloques nuevos. Para agregar un bloque tienen que resolver un problema matemático que exige muchísimo cálculo, y gastar electricidad y equipos. A eso se le llama **prueba de trabajo** (*proof of work*). El minero que lo resuelve primero agrega el bloque y cobra una recompensa en bitcoin recién creados, más las comisiones de las operaciones que incluyó.

La red ajusta sola la dificultad para que salga, en promedio, **un bloque cada diez minutos**, haya pocos o muchos mineros. Ese gasto de energía es lo que hace carísimo reescribir el historial: para modificar operaciones pasadas habría que superar el poder de cálculo del resto de la red. Cómo se hace hoy, con qué equipos y si conviene en Argentina lo contamos en [minería de Bitcoin: cómo funciona](/guias/mineria-de-bitcoin-como-funciona).

## ¿Por qué hay solo 21 millones?

Las reglas de Bitcoin fijan que nunca van a existir más de **21 millones de bitcoin**. Los nuevos entran a circulación solo como recompensa a los mineros, y esa recompensa se reduce a la mitad cada 210.000 bloques, más o menos cada cuatro años. Ese evento se llama **halving** (lo explicamos en detalle en [qué es el halving de Bitcoin y cuándo es el próximo](/guias/halving-bitcoin-que-es-proximo)). El último fue en abril de 2024 y el próximo se espera para 2028. Como la recompensa se achica cada vez, el último bitcoin se va a emitir recién alrededor del año 2140.

Esa emisión fija y conocida de antemano es una de las razones por las que mucha gente en Argentina mira a Bitcoin: nadie puede decidir imprimir más. Ahora bien, que la oferta sea limitada no garantiza que el precio suba, porque el precio depende también de la demanda.

## ¿Qué es un satoshi?

No hace falta comprar un bitcoin entero. Cada bitcoin se divide en 100 millones de partes llamadas **satoshis** (o *sats*). Por eso se puede empezar con montos chicos en pesos: comprás la fracción que te alcanza. Podés ver cuánto vale hoy un bitcoin en pesos y en dólares en nuestra página de [precio de bitcoin](/precio-bitcoin).

## ¿Para qué se usa?

- **Ahorro de largo plazo.** Hay quienes lo ven como una reserva de valor por su emisión limitada. Es un uso que convive con una volatilidad muy alta: en su historia, bitcoin tuvo caídas de más del 70 % desde sus máximos.
- **Enviar dinero entre países.** Se puede mandar a cualquier parte del mundo sin intermediarios bancarios, con comisiones que dependen de la congestión de la red.
- **Pagos.** La **red Lightning**, que funciona por encima de Bitcoin, permite pagos chicos casi instantáneos y muy baratos (lo explicamos en [qué es Lightning Network](/guias/lightning-network-que-es-como-usarla)).
- **Resguardo frente a controles.** En países con restricciones cambiarias o bancarias, una billetera propia no depende de que un banco autorice el movimiento.

## Bitcoin no es lo mismo que "cripto"

Bitcoin fue la primera criptomoneda, pero después aparecieron miles más. Muchas tienen un equipo o una fundación que las controla, emisiones que pueden cambiar o promesas de rendimiento. Las **stablecoins** como el USDT, por ejemplo, buscan seguir el valor del dólar y las emite una empresa; en Argentina se usan como "dólar cripto" y te lo explicamos en [cómo comprar USDT en Argentina](/guias/como-comprar-usdt-en-argentina). Cuando alguien te ofrece "una cripto nueva que va a ser el próximo bitcoin", conviene desconfiar.

## ¿Es legal Bitcoin en Argentina?

Sí, tener, comprar y vender bitcoin es legal en Argentina. No es moneda de curso legal (nadie está obligado a aceptarlo como pago), pero es un activo que se puede tener y operar. Las empresas que ofrecen compra, venta o custodia de cripto en el país tienen que inscribirse como **Proveedores de Servicios de Activos Virtuales (PSAV)** ante la CNV, que publica el [registro de PSAV](${CNV_PSAV_URL}). Antes de usar una plataforma, conviene chequearla: lo explicamos en la guía de [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv).

Tener bitcoin también tiene consecuencias impositivas: la tenencia al 31 de diciembre puede entrar en Bienes Personales y las ventas con ganancia, en Ganancias. Lo detallamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca), con los criterios de la [página oficial de ARCA](${ARCA_GANANCIAS_URL}).

## Riesgos que conviene conocer

- **Volatilidad.** El precio puede subir o bajar mucho en días. No pongas dinero que vas a necesitar pronto.
- **Errores irreversibles.** Las operaciones no se pueden deshacer: si mandás a una dirección equivocada, no hay a quién reclamar.
- **Custodia.** Si perdés tus claves o te las roban, perdés los fondos. Te lo explicamos en [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto).
- **Estafas.** Promesas de ganancias garantizadas, falsos asesores y sitios clonados usan el nombre de Bitcoin para robar. Nadie puede asegurar rendimientos. Te contamos cómo detectarlas en [estafas con criptomonedas](/guias/estafas-cripto-como-detectarlas).

## Cómo empezar

Si querés tener tu primera fracción de bitcoin, el camino más simple es comprar con pesos en una plataforma registrada en la CNV. Te lo contamos paso a paso en [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina), y cuando quieras volver a pesos, en [cómo pasar cripto a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es Bitcoin en pocas palabras?",
        answer:
          "Es dinero digital que funciona en una red sin banco central ni empresa a cargo. Las operaciones quedan registradas en una cadena de bloques pública y nunca van a existir más de 21 millones de bitcoin.",
      },
      {
        question: "¿Quién controla Bitcoin?",
        answer:
          "Nadie en particular. Las reglas están en un software de código abierto y miles de computadoras en todo el mundo verifican cada operación. Cambiar las reglas requiere que la mayoría de quienes usan la red acepte el cambio.",
      },
      {
        question: "¿Tengo que comprar un bitcoin entero?",
        answer:
          "No. Cada bitcoin se divide en 100 millones de satoshis, así que podés comprar la fracción que te alcance con pesos.",
      },
      {
        question: "¿Qué es el halving de Bitcoin?",
        answer:
          "Es la reducción a la mitad de la recompensa que reciben los mineros, que ocurre cada 210.000 bloques, más o menos cada cuatro años. El último fue en abril de 2024 y el próximo se espera para 2028.",
      },
      {
        question: "¿Es legal tener bitcoin en Argentina?",
        answer:
          "Sí. No es moneda de curso legal, pero se puede tener, comprar y vender. Las plataformas que operan en el país deben estar inscriptas como PSAV en la CNV, y las tenencias y ganancias pueden tener que declararse ante ARCA.",
      },
      {
        question: "¿Bitcoin es anónimo?",
        answer:
          "No del todo. La cadena de bloques es pública y muestra direcciones, no nombres. Si una dirección queda vinculada a tu identidad, por ejemplo por retirar desde un exchange con verificación de DNI, se pueden rastrear los movimientos.",
      },
    ],
    related: [
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Cómo guardar tus cripto de forma segura" },
      { href: "/guias/que-es-ethereum-como-funciona", label: "Qué es Ethereum y en qué se diferencia de Bitcoin" },
      { href: "/precio-bitcoin", label: "Precio de bitcoin hoy en pesos" },
    ],
  },
  {
    slug: "estafas-cripto-como-detectarlas",
    title: "Estafas con criptomonedas: cómo detectarlas y qué hacer en Argentina",
    shortTitle: "Estafas cripto",
    description:
      "Las estafas con criptomonedas más comunes en Argentina (falsos asesores, ganancias garantizadas, sitios clonados, P2P y romance), las señales para detectarlas, cómo verificar una plataforma en la CNV y qué hacer si te estafaron.",
    updated: "2026-12-22",
    body: `Las criptomonedas no son una estafa, pero los estafadores las usan mucho: las operaciones no se pueden revertir, se mueven rápido de un país a otro y mucha gente todavía no conoce bien cómo funcionan. Esta guía repasa las trampas más comunes en Argentina, las señales que se repiten en casi todas y qué hacer si ya mandaste plata.

## La regla de oro: nadie garantiza ganancias

Casi todas las estafas cripto empiezan con una promesa: "duplicás tu plata en 30 días", "rendimiento fijo del 2 % diario", "un sistema automático que no pierde nunca". El precio de bitcoin y del resto de las criptomonedas sube y baja todo el tiempo, y **nadie puede asegurar un rendimiento**. Si alguien te lo garantiza, o te miente o te quiere usar para captar a otros.

## Las estafas más comunes

### Falsos asesores e "inversiones" con ganancias fijas

Te contacta alguien por Instagram, WhatsApp o Telegram (a veces con la foto de un famoso o de un supuesto "trader" exitoso) y te ofrece manejar tu plata. Al principio te muestra ganancias en un panel y hasta te deja retirar un poco para que confíes. Cuando ponés más, aparecen "comisiones", "impuestos" o "costos de liberación" que tenés que pagar antes de retirar. La plata nunca vuelve: el panel era solo una pantalla.

### Esquemas Ponzi y piramidales

Pagan "ganancias" a los primeros con la plata que ponen los que entran después. Suelen tener un plan de referidos generoso (te pagan por sumar gente) y un nombre que suena a fondo de inversión o a proyecto tecnológico. Funcionan mientras entra plata nueva; cuando deja de entrar, desaparecen. En Argentina hubo casos con miles de afectados que siguieron exactamente este patrón.

### Sitios y apps clonados

Copian el diseño de un exchange o de una billetera conocida y te llegan por un anuncio pago en buscadores, un mail o un mensaje con un link apenas distinto al real. Si cargás tu usuario, tu clave o tu código de verificación, te vacían la cuenta. Variante: apps falsas en tiendas de aplicaciones o extensiones de navegador que piden tus **palabras de recuperación** (la frase de 12 o 24 palabras de tu billetera).

### Falso soporte técnico

Publicás una duda en redes o en un grupo y enseguida te escribe "el soporte" de un exchange por mensaje privado. Te pide la frase de recuperación, que instales un programa para "ver tu pantalla" o que mandes fondos a una "billetera segura". **El soporte real nunca te va a pedir tu frase de recuperación ni tu clave**, y casi nunca te escribe primero por privado.

### Estafas en operaciones P2P

En el mercado de persona a persona, el estafador te manda un comprobante de transferencia falso o editado para que liberes los USDT o los bitcoin, o paga con una cuenta bancaria de un tercero que después reclama la operación como fraude. Liberá siempre después de ver la plata acreditada en tu cuenta, a tu nombre y desde una cuenta del mismo titular que figura en la plataforma. Más detalles en [cómo pasar cripto a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

### Estafas románticas o de "amistad"

Alguien te contacta por una app de citas o por un mensaje "equivocado", construye una relación durante semanas y en algún momento te recomienda una plataforma donde a él o a ella "le va muy bien". La plataforma es falsa y está controlada por el mismo grupo. Es una de las modalidades que más plata mueve en el mundo porque juega con la confianza.

### Sorteos y regalos falsos

"Mandá 0,01 BTC y te devolvemos el doble", firmado por una cuenta que imita a un empresario famoso o a un exchange. Nadie regala criptomonedas a cambio de que primero le mandes las tuyas.

## Señales de alerta

Si ves una o más de estas señales, frená:

- **Ganancias garantizadas, fijas o muy altas** en poco tiempo.
- **Apuro**: "quedan pocos lugares", "la oferta vence hoy".
- **Te piden la frase de recuperación, tu clave o un código** que te llegó por SMS o mail.
- **Te piden pagar para poder retirar** tu propia plata.
- **Te contactaron primero**, sin que vos lo pidieras, por redes o mensajería.
- **La empresa no aparece en el registro de la CNV** o no podés saber quién está detrás.
- **Pagos a nombre de terceros** o pedidos de transferir a cuentas de personas que no conocés.
- **El link es casi igual al real** pero tiene una letra cambiada, un guion de más u otra terminación.

## Cómo verificar una plataforma antes de usarla

En Argentina, las empresas que ofrecen servicios con criptomonedas a terceros tienen que estar inscriptas como **Proveedores de Servicios de Activos Virtuales (PSAV)** en la Comisión Nacional de Valores. Antes de cargar un peso:

1. Buscá el nombre exacto de la empresa en el [registro oficial de PSAV de la CNV](${CNV_REGISTRO_URL}). Si no está, no la uses.
2. Entrá siempre escribiendo la dirección a mano o desde un favorito que guardaste vos, no desde anuncios ni links que te mandaron.
3. Bajá las apps solo desde la tienda oficial y revisá quién es el desarrollador.
4. Buscá el nombre de la plataforma junto a la palabra "estafa" o "denuncia" para ver experiencias de otros usuarios.

Estar registrada no garantiza que no pierdas plata por la baja del precio, pero sí que la empresa está identificada y sujeta a reglas. Lo explicamos en detalle en [exchanges y billeteras registrados en la CNV](/guias/exchanges-registrados-cnv).

## Cómo protegerte en el día a día

- **Tu frase de recuperación no se comparte con nadie, nunca.** Guardala en papel, fuera de internet. Lo contamos en [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto).
- **Activá la verificación en dos pasos** con una app de autenticación, no solo con SMS.
- **Usá una clave distinta** para cada exchange y para tu mail.
- **Probá con un monto chico** cada vez que mandás a una dirección nueva.
- **Desconfiá de lo urgente.** Una oportunidad real no desaparece en diez minutos.

## Qué hacer si te estafaron

Actuar rápido ayuda, aunque recuperar la plata es difícil porque las operaciones en cadena no se pueden revertir.

1. **Cortá el contacto y no pagues nada más.** Las "comisiones para liberar fondos" y los supuestos servicios de "recuperación de cripto" que aparecen después suelen ser una segunda estafa.
2. **Juntá toda la evidencia**: capturas de chats, perfiles, links, números de teléfono, comprobantes de transferencia, direcciones de billetera y los identificadores (hash) de cada operación.
3. **Avisá a la plataforma** desde la que mandaste los fondos y a la que llegaron, si es un exchange identificado. A veces pueden congelar una cuenta si se enteran a tiempo.
4. **Si te robaron el acceso**, cambiá las claves de tu mail y de tus cuentas, y revisá qué dispositivos tienen sesión iniciada.
5. **Hacé la denuncia penal** en una comisaría o fiscalía. El Ministerio Público Fiscal tiene una unidad especializada en delitos informáticos, la [UFECI](${UFECI_URL}), que recibe denuncias y orienta sobre cómo presentarlas.
6. **Si la estafa usa el nombre de una empresa que se presenta como autorizada**, consultá a la [CNV](${CNV_URL}) para que pueda alertar al público.

${DYOR}`,
    faq: [
      {
        question: "¿Cómo sé si una inversión en criptomonedas es una estafa?",
        answer:
          "Las señales más claras son ganancias garantizadas o fijas, apuro para que pongas plata, pedidos de tu frase de recuperación o de pagos para poder retirar, y una empresa que no figura en el registro de PSAV de la CNV.",
      },
      {
        question: "¿Se puede recuperar la plata de una estafa cripto?",
        answer:
          "Es difícil, porque las operaciones en la cadena de bloques no se pueden revertir. Conviene avisar enseguida a los exchanges involucrados y hacer la denuncia penal. Desconfiá de quienes cobran por adelantado para 'recuperar' fondos: suelen ser otra estafa.",
      },
      {
        question: "¿Dónde denuncio una estafa con criptomonedas en Argentina?",
        answer:
          "En una comisaría o fiscalía. El Ministerio Público Fiscal cuenta con la UFECI, una unidad especializada en ciberdelitos. Si la estafa usa el nombre de una empresa que dice estar autorizada, también podés avisar a la CNV.",
      },
      {
        question: "¿Un exchange me puede pedir la frase de recuperación?",
        answer:
          "No. Ningún exchange, billetera ni soporte técnico legítimo te va a pedir tu frase de recuperación ni tu clave. Quien la tiene controla tus fondos.",
      },
      {
        question: "¿Que una plataforma esté registrada en la CNV significa que es segura?",
        answer:
          "Significa que la empresa está identificada y sujeta a las reglas de la CNV, lo que reduce mucho el riesgo de fraude. No te protege de las bajas del precio ni de errores propios, como mandar fondos a una dirección equivocada.",
      },
    ],
    related: [
      { href: "/guias/exchanges-registrados-cnv", label: "Exchanges registrados en la CNV" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Cómo guardar tus cripto de forma segura" },
      { href: "/guias/como-comprar-bitcoin-en-argentina", label: "Cómo comprar bitcoin en Argentina" },
    ],
  },
  {
    slug: "halving-bitcoin-que-es-proximo",
    title: "Halving de Bitcoin: qué es, cuándo es el próximo y qué pasó en los anteriores",
    shortTitle: "Halving de Bitcoin",
    description:
      "Qué es el halving de Bitcoin, por qué existe, cuándo fueron los cuatro anteriores (2012, 2016, 2020 y 2024), cuándo se espera el próximo (2028), cómo afecta a los mineros y qué conviene saber antes de creer en promesas de precio.",
    updated: "2026-12-24",
    body: `El **halving** es uno de los eventos más nombrados de Bitcoin: cada cuatro años, más o menos, la cantidad de bitcoin nuevos que entran en circulación se reduce a la mitad. Pasa de forma automática, está escrito en las reglas desde 2009 y nadie lo puede adelantar, postergar ni cancelar. Esta guía explica qué es, por qué existe, cuándo fueron los anteriores, cuándo se espera el próximo y qué conviene saber antes de escuchar a quien promete que "después del halving bitcoin siempre sube".

## ¿Qué es el halving?

En Bitcoin no hay un banco central que emita moneda. Los bitcoin nuevos nacen de una sola forma: como **recompensa para los mineros**, las computadoras que arman cada bloque de operaciones y lo agregan a la cadena. Cada bloque nuevo, que sale en promedio cada diez minutos, le paga al minero que lo resolvió una cantidad fija de bitcoin recién creados (además de las comisiones de las operaciones que incluyó).

El halving (en inglés, "reducción a la mitad") es el momento en que esa recompensa fija se corta al 50 %. Ocurre cada **210.000 bloques**. Como sale un bloque cada diez minutos en promedio, 210.000 bloques equivalen a unos cuatro años. Por eso se dice que el halving es "cada cuatro años", aunque en realidad lo marca el número de bloque y no el calendario.

Si querés repasar cómo funcionan los bloques y la minería desde cero, lo explicamos en [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona).

## ¿Por qué existe?

Satoshi Nakamoto, el creador de Bitcoin, diseñó una emisión que fuera **predecible y limitada**. En el [*white paper* de Bitcoin](${BITCOIN_WHITEPAPER_URL}) ya aparece la idea de que los nuevos bitcoin funcionen como incentivo para quienes sostienen la red, y el software fijó desde el primer día cómo iba a bajar esa emisión.

El resultado es que nunca van a existir más de **21 millones de bitcoin**. La recompensa empezó en 50 bitcoin por bloque y se va partiendo a la mitad: 25, 12,5, 6,25, 3,125... Sumando todos esos tramos, la emisión total se acerca a 21 millones sin pasarse nunca. El último satoshi (la parte más chica de un bitcoin, la cien millonésima) se va a emitir alrededor del año 2140.

Para alguien que vive en Argentina, la comparación es inevitable: mientras un peso puede perder valor porque se emite más, la política monetaria de Bitcoin es pública, fija y conocida con décadas de anticipación. Eso no lo convierte en una inversión segura, pero explica por qué el halving genera tanta atención.

## Los halvings anteriores

Hasta hoy hubo cuatro halvings:

| Halving | Bloque | Fecha aproximada | Recompensa por bloque |
|---|---|---|---|
| Primero | 210.000 | noviembre de 2012 | de 50 a 25 BTC |
| Segundo | 420.000 | julio de 2016 | de 25 a 12,5 BTC |
| Tercero | 630.000 | mayo de 2020 | de 12,5 a 6,25 BTC |
| Cuarto | 840.000 | abril de 2024 | de 6,25 a 3,125 BTC |

Desde el halving de abril de 2024, la red emite unos **450 bitcoin nuevos por día** (144 bloques diarios por 3,125 BTC cada uno), la mitad de los cerca de 900 diarios que salían antes. Hoy ya circulan más de 20 millones de bitcoin, es decir, más del 95 % de todos los que van a existir.

## ¿Cuándo es el próximo halving?

El quinto halving va a ocurrir en el **bloque 1.050.000**, y se espera para **alrededor de abril de 2028**. No hay una fecha exacta porque los bloques no salen cada diez minutos clavados: a veces salen más rápido y a veces más lento, y la red corrige la dificultad cada 2.016 bloques (unas dos semanas) para volver al promedio. A medida que se acerca, las estimaciones se afinan a días y después a horas.

En ese halving la recompensa va a bajar de 3,125 a **1,5625 bitcoin por bloque**, y la emisión diaria quedará en torno a 225 bitcoin.

## ¿Qué les pasa a los mineros?

Para los mineros, el halving es un recorte de ingresos de un día para el otro: siguen gastando la misma electricidad y los mismos equipos, pero cobran la mitad de bitcoin nuevos por cada bloque. Lo que suele pasar después es una mezcla de tres cosas:

- **Los menos eficientes apagan máquinas.** Si el costo de la energía supera lo que ganan, dejan de minar o venden sus equipos.
- **La dificultad se ajusta.** Si se va poder de cálculo de la red, la dificultad baja en el siguiente ajuste y los que quedan encuentran bloques con menos esfuerzo.
- **Las comisiones pesan más.** Con cada halving, las comisiones que pagan los usuarios por sus operaciones son una parte mayor del ingreso del minero. A muy largo plazo, cuando la recompensa sea mínima, la seguridad de la red va a depender sobre todo de esas comisiones.

En Argentina el costo de la energía es lo que define si minar es negocio, y cambia según la tarifa, la región y los subsidios. Hay emprendimientos que aprovechan gas que de otro modo se quemaría o se desperdiciaría en yacimientos, pero para un particular que conecta un equipo en su casa los números rara vez cierran, y más todavía después de cada halving. Lo detallamos en [minería de Bitcoin: qué es y si conviene minar en Argentina](/guias/mineria-de-bitcoin-como-funciona).

## ¿El halving hace subir el precio?

Es la pregunta del millón y la respuesta honesta es: **no se sabe**. Los argumentos que se escuchan son de oferta y demanda: si entran menos bitcoin nuevos al mercado y la demanda se mantiene o crece, la presión vendedora de los mineros baja. Y es cierto que en ciclos pasados hubo subas fuertes en los meses posteriores a un halving.

Pero hay que tener en cuenta varias cosas:

- **Pocos casos.** Cuatro halvings son muy pocos datos para sacar una regla. Además, en cada ciclo influyeron otros factores: tasas de interés, entrada de inversores institucionales, fondos cotizados en bolsa, crisis de exchanges.
- **El halving se conoce de antemano.** Cualquiera puede calcular cuándo va a ser, así que el mercado lo tiene en cuenta mucho antes.
- **Cada vez pesa menos.** El recorte de la emisión es proporcionalmente más chico a medida que crece la cantidad de bitcoin que ya circula.
- **Hubo caídas grandes en el medio.** Después de los máximos de cada ciclo, bitcoin tuvo bajas de más del 70 %.

Podés seguir cómo se mueve el precio en pesos y en dólares en nuestra página de [precio de bitcoin hoy](/precio-bitcoin).

## Cuidado con las promesas por el halving

Cada vez que se acerca un halving aparecen mensajes del tipo "comprá ahora que después del halving se multiplica", "grupo VIP con señales para el halving" o monedas nuevas que dicen copiar su mecánica. Nadie puede garantizar qué va a hacer el precio. Si alguien te promete ganancias seguras usando el halving como argumento, es una señal de alerta: te lo explicamos en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas).

Si decidís comprar, hacelo en una plataforma inscripta como Proveedor de Servicios de Activos Virtuales en la [CNV](${CNV_PSAV_URL}) (lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv)) y con plata que no vayas a necesitar pronto. El paso a paso está en [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina), y si vas a guardarlo a largo plazo, en [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto). Recordá también que la tenencia y las ganancias pueden tener que declararse: lo detallamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca), según los criterios de la [página oficial de ARCA](${ARCA_GANANCIAS_URL}).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es el halving de Bitcoin?",
        answer:
          "Es la reducción a la mitad de la recompensa en bitcoin nuevos que reciben los mineros por cada bloque. Ocurre cada 210.000 bloques, más o menos cada cuatro años, y está fijado en las reglas de Bitcoin desde 2009.",
      },
      {
        question: "¿Cuándo es el próximo halving de Bitcoin?",
        answer:
          "Va a ocurrir en el bloque 1.050.000 y se espera para alrededor de abril de 2028. La fecha exacta depende de la velocidad a la que salgan los bloques, por eso se va afinando a medida que se acerca.",
      },
      {
        question: "¿Cuándo fue el último halving?",
        answer:
          "En abril de 2024, en el bloque 840.000. La recompensa por bloque bajó de 6,25 a 3,125 bitcoin, y la emisión diaria pasó de unos 900 a unos 450 bitcoin.",
      },
      {
        question: "¿Cuántos halvings va a haber?",
        answer:
          "Más de 30 en total. La recompensa se divide a la mitad hasta que se vuelve menor que un satoshi, la unidad mínima de bitcoin, algo que se estima alrededor del año 2140. A partir de ahí los mineros van a cobrar solo las comisiones.",
      },
      {
        question: "¿Después del halving siempre sube bitcoin?",
        answer:
          "No hay garantía. En ciclos anteriores hubo subas en los meses posteriores, pero con solo cuatro casos y muchos otros factores en juego no se puede sacar una regla. También hubo caídas de más del 70 % después de los máximos de cada ciclo.",
      },
      {
        question: "¿El halving afecta a quien ya tiene bitcoin?",
        answer:
          "No de forma directa: tus bitcoin siguen siendo los mismos y no se dividen. Lo único que cambia es cuántos bitcoin nuevos se emiten por bloque.",
      },
    ],
    related: [
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
      { href: "/precio-bitcoin", label: "Precio de bitcoin hoy en pesos" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas con criptomonedas" },
    ],
  },
  {
    slug: "que-es-ethereum-como-funciona",
    title: "Qué es Ethereum y cómo funciona: guía para entenderlo desde Argentina",
    shortTitle: "Qué es Ethereum",
    description:
      "Qué es Ethereum, en qué se diferencia de Bitcoin, qué son el ether (ETH), los contratos inteligentes, el gas y el staking, qué cambió con The Merge y qué conviene saber en Argentina antes de comprar ETH.",
    updated: "2026-12-25",
    body: `**Ethereum** es la segunda red cripto más grande del mundo después de Bitcoin, y probablemente la que más se nombra cuando se habla de stablecoins, NFT, finanzas descentralizadas (DeFi) o tokenización. Muchas veces se la confunde con su moneda, el **ether (ETH)**, pero son dos cosas distintas: Ethereum es la red; el ether es lo que se usa para pagar dentro de ella. Esta guía explica qué es, cómo funciona, en qué se diferencia de Bitcoin y qué conviene tener en cuenta si estás en Argentina.

## ¿Qué es Ethereum?

Ethereum es una cadena de bloques pública, como Bitcoin, pero pensada para algo más que mandar y recibir dinero. Además de registrar quién tiene cuánto, puede ejecutar **programas** que viven en la propia cadena. A esos programas se los llama **contratos inteligentes** (*smart contracts*).

La idea la presentó Vitalik Buterin, un programador ruso-canadiense, en un documento de 2013, y la red empezó a funcionar en **julio de 2015**. Desde entonces la desarrollan muchos equipos independientes y la sostiene una fundación sin fines de lucro, la Ethereum Foundation, que no controla la red: los cambios salen de propuestas públicas que tienen que adoptar quienes la operan.

Si todavía no tenés claro qué es una cadena de bloques, conviene empezar por [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona): los conceptos de bloque, billetera y clave privada son los mismos.

## Ethereum y ether: la red y la moneda

- **Ethereum** es la red: miles de computadoras en todo el mundo que guardan una copia de la cadena y ejecutan los contratos.
- **Ether (ETH)** es la moneda nativa. Sirve para pagar las comisiones de cada operación, se usa como garantía en muchas aplicaciones y es lo que se compra y se vende en los exchanges cuando alguien dice "compré Ethereum".

La unidad más chica del ether se llama *wei*, y para las comisiones se usa mucho el *gwei* (mil millones de wei). No hace falta comprar un ether entero: igual que con bitcoin, se pueden comprar fracciones.

## ¿Qué son los contratos inteligentes?

Un contrato inteligente es un programa que se publica en la cadena y que se ejecuta siempre igual, sin que nadie lo pueda frenar ni modificar a mitad de camino (salvo que el propio código lo prevea). Funciona con reglas del tipo "si pasa A, entonces hacé B".

Algunos ejemplos de lo que se construye con ellos:

- **Stablecoins.** Buena parte de los dólares digitales que circulan, como USDT y USDC, existen como tokens dentro de Ethereum y de otras redes. Si te interesa el dólar cripto, lo explicamos en [cómo comprar USDT en Argentina](/guias/como-comprar-usdt-en-argentina).
- **Finanzas descentralizadas (DeFi).** Aplicaciones para prestar, pedir prestado o intercambiar cripto sin un intermediario tradicional; las reglas están en el código.
- **Tokens y tokenización.** Cualquiera puede crear un token nuevo en pocos minutos. Por eso también es donde aparecen muchos proyectos dudosos.
- **NFT.** Certificados digitales únicos, usados para arte, entradas o coleccionables.

Que un contrato sea automático no significa que sea seguro: si el código tiene un error, puede haber pérdidas, y una vez enviada una operación no se puede revertir.

## ¿Qué es el gas?

Cada operación en Ethereum, desde mandar ETH hasta usar un contrato, consume recursos de la red. Ese consumo se mide en **gas**, y se paga en ether. Cuanto más compleja es la operación, más gas consume; cuanta más gente quiere usar la red al mismo tiempo, más cara se pone cada unidad de gas.

Desde una actualización de agosto de 2021, una parte de cada comisión se **quema**, es decir, se destruye y sale de circulación. Por eso la cantidad total de ether puede crecer o achicarse según cuánto se use la red.

En la práctica, mandar ETH o tokens por la red principal de Ethereum puede costar desde centavos hasta varios dólares según el momento. Para abaratar, existen las **redes de capa 2** (*layer 2*), como Arbitrum, Optimism o Base, que agrupan muchas operaciones y las anotan después en Ethereum. Son más baratas, pero son redes distintas: si mandás fondos, la billetera de destino tiene que estar en la misma red, igual que pasa con USDT.

## The Merge: de la minería al staking

Hasta septiembre de 2022, Ethereum funcionaba como Bitcoin: los bloques los armaban **mineros** que competían con computadoras y gastaban mucha electricidad (prueba de trabajo). El **15 de septiembre de 2022** la red hizo un cambio conocido como **The Merge** y pasó a **prueba de participación** (*proof of stake*).

Ahora los bloques los proponen y validan **validadores**: participantes que dejan inmovilizados 32 ETH como garantía. Si hacen bien su trabajo, cobran una recompensa; si intentan hacer trampa o se desconectan mucho tiempo, pueden perder parte de su garantía. Según la Ethereum Foundation, el cambio redujo el consumo de energía de la red en más de un 99 %.

**Staking** es justamente eso: inmovilizar ether para ayudar a validar la red a cambio de una recompensa. La mayoría de las personas no corre su propio validador, sino que hace staking a través de un exchange o de un servicio especializado. Antes de hacerlo conviene entender tres cosas: la recompensa no es fija ni está garantizada, puede haber plazos para retirar, y si el servicio quiebra o lo hackean, podés perder lo depositado.

## Diferencias con Bitcoin

| | Bitcoin | Ethereum |
|---|---|---|
| Para qué se pensó | Dinero digital entre personas | Plataforma para programas y aplicaciones |
| Moneda | bitcoin (BTC) | ether (ETH) |
| Emisión máxima | 21 millones, fija | Sin tope fijo; parte de las comisiones se quema |
| Cómo se validan los bloques | Minería (prueba de trabajo) | Validadores (prueba de participación) |
| Tiempo por bloque | unos 10 minutos | unos 12 segundos |
| Cambios en las reglas | Muy conservadores | Actualizaciones más frecuentes |

Ninguna es "mejor" en todo: son diseños distintos con objetivos distintos. Bitcoin prioriza ser simple y difícil de cambiar; Ethereum prioriza ser flexible. Si te interesa la política monetaria de Bitcoin, lo contamos en [halving de Bitcoin](/guias/halving-bitcoin-que-es-proximo).

## Ethereum en Argentina

En Argentina, Ethereum se usa sobre todo de tres formas: para **ahorrar o invertir en ETH**, como **red para mover stablecoins** y, en menor medida, para usar aplicaciones DeFi.

Si querés comprar ether, el camino es el mismo que para bitcoin: una plataforma inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) ante la [CNV](${CNV_PSAV_URL}), con tu identidad verificada. Lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv) y el paso a paso de compra está en [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina), que aplica igual para ETH. Podés consultar el [registro oficial de PSAV](${CNV_REGISTRO_URL}) antes de abrir una cuenta.

Para guardarlo, cualquier billetera compatible con Ethereum sirve, y las mismas reglas de seguridad que para bitcoin aplican acá: [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto). Una advertencia extra: en Ethereum es común que una aplicación te pida **permiso para mover tus tokens**. Firmar un permiso en un sitio falso es una de las formas más comunes de perder fondos; si dudás, no firmes.

En lo impositivo, el ether recibe el mismo tratamiento que otras criptomonedas: la tenencia y las ganancias por venta pueden tener que declararse. Lo detallamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca), según los criterios de la [página oficial de ARCA](${ARCA_GANANCIAS_URL}). Y las recompensas de staking pueden considerarse ingresos: consultá con un contador si las recibís.

## Riesgos a tener en cuenta

- **Volatilidad.** El precio del ether sube y baja con fuerza, en general más que el de bitcoin. Hubo caídas de más del 70 % desde sus máximos.
- **Tokens y proyectos dudosos.** Que algo "esté en Ethereum" no dice nada sobre su calidad. Cualquiera puede lanzar un token. Las promesas de rendimientos fijos altos son la señal de alerta más clara: te lo contamos en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas).
- **Errores sin vuelta atrás.** Una operación enviada a la dirección o red equivocada no se puede revertir.
- **Riesgo de las plataformas.** Si dejás tu ETH en un exchange o en un servicio de staking, dependés de que esa empresa funcione bien.

${DYOR}`,
    faq: [
      {
        question: "¿Qué es Ethereum en pocas palabras?",
        answer:
          "Es una red de cadena de bloques pública que, además de registrar transferencias, ejecuta programas llamados contratos inteligentes. Su moneda nativa es el ether (ETH), que se usa para pagar las comisiones de la red.",
      },
      {
        question: "¿Ethereum y ether son lo mismo?",
        answer:
          "No. Ethereum es la red y el ether (ETH) es su moneda. En el uso diario se dice \"comprar Ethereum\", pero lo que se compra es ether.",
      },
      {
        question: "¿Cuál es la diferencia entre Bitcoin y Ethereum?",
        answer:
          "Bitcoin se pensó como dinero digital y tiene una emisión máxima fija de 21 millones. Ethereum se pensó como plataforma para aplicaciones, no tiene tope fijo de emisión y desde 2022 valida bloques con prueba de participación en lugar de minería.",
      },
      {
        question: "¿Se puede minar Ethereum?",
        answer:
          "No. Desde The Merge, en septiembre de 2022, Ethereum dejó la minería y pasó a prueba de participación: los bloques los validan participantes que dejan ether en garantía (staking).",
      },
      {
        question: "¿Qué es el gas en Ethereum?",
        answer:
          "Es la unidad que mide cuántos recursos consume una operación en la red. Se paga en ether y su precio sube cuando hay mucha demanda. Las redes de capa 2 permiten operar con comisiones más bajas.",
      },
      {
        question: "¿Es legal comprar Ethereum en Argentina?",
        answer:
          "Sí. Se puede comprar en plataformas inscriptas como PSAV ante la CNV. La tenencia y las ganancias pueden tener que declararse ante ARCA.",
      },
    ],
    related: [
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
      { href: "/guias/como-comprar-usdt-en-argentina", label: "Cómo comprar USDT en Argentina" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Cómo guardar tus cripto de forma segura" },
    ],
  },
  {
    slug: "mineria-de-bitcoin-como-funciona",
    title: "Minería de Bitcoin: qué es, cómo funciona y si conviene minar en Argentina",
    shortTitle: "Minería de Bitcoin",
    description:
      "Qué es la minería de Bitcoin, cómo funcionan la prueba de trabajo, la dificultad y los pools, qué equipos se usan, de qué depende la rentabilidad, qué hay que saber en Argentina (energía, legalidad, ARCA) y cómo detectar las estafas de minería en la nube.",
    updated: "2026-12-26",
    body: `La **minería de Bitcoin** es el proceso que mantiene funcionando la red: es la forma en que se arman los bloques de operaciones, se protege el historial contra fraudes y se emiten los bitcoin nuevos. El nombre viene de una analogía con el oro, pero no hay nada que excavar: son computadoras especializadas que hacen cálculos sin parar y gastan electricidad. Esta guía explica cómo funciona, qué hace falta para minar, de qué depende que sea negocio y qué conviene saber si estás en Argentina, incluidas las estafas más comunes que usan la palabra "minería" como gancho.

## ¿Qué es la minería de Bitcoin?

Bitcoin no tiene un banco ni una empresa que confirme las operaciones. En su lugar, miles de participantes compiten para agregar el siguiente bloque a la cadena. Esos participantes son los **mineros**.

Cada minero junta operaciones pendientes en un bloque candidato y trata de "sellarlo". El que lo logra primero lo difunde a la red, los demás nodos verifican que todo esté en regla y, si lo está, lo suman a su copia de la cadena. Como premio, ese minero cobra dos cosas:

- **La recompensa por bloque** (*subsidio*): bitcoin recién creados. Es la única vía por la que entran bitcoin nuevos a circulación. Desde el halving de abril de 2024 son **3,125 BTC por bloque**.
- **Las comisiones** que pagaron los usuarios por las operaciones que incluyó en el bloque.

Si todavía no tenés claro qué es un bloque o una cadena de bloques, conviene arrancar por [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona).

## Cómo funciona: la prueba de trabajo

"Sellar" un bloque significa encontrar un número que, combinado con los datos del bloque y pasado por una función matemática llamada **SHA-256**, dé un resultado (un *hash*) menor que un objetivo que fija la red. No hay atajo: la única forma de encontrarlo es probar números, uno tras otro, billones de veces por segundo. Encontrar la respuesta cuesta muchísimo; verificarla, en cambio, le lleva a cualquier computadora una fracción de segundo.

A ese sistema se lo llama **prueba de trabajo** (*proof of work*) y está descripto en la sección 4 del [*white paper* de Bitcoin](${BITCOIN_WHITEPAPER_URL}), que Satoshi Nakamoto publicó en 2008. La idea es que reescribir el historial sea carísimo: para modificar una operación vieja habría que rehacer el trabajo de ese bloque y de todos los que vinieron después, más rápido que el resto de la red junta.

### La dificultad

Si hay más mineros, se encuentran bloques más rápido; si se van, más lento. Para que eso no altere la emisión, la red **ajusta la dificultad cada 2016 bloques** (unas dos semanas): la sube si los bloques salieron más rápido de lo previsto y la baja si salieron más lento. El objetivo es que salga **un bloque cada diez minutos en promedio**, unos 144 por día.

A la potencia total de cálculo de la red se la llama **hashrate** y se mide en *hashes* por segundo (hoy, en exahashes: trillones de millones). Cuando sube el hashrate, la red es más difícil de atacar, pero a cada minero le toca una porción más chica de las recompensas.

## ¿Qué equipos se usan?

En los primeros años de Bitcoin se podía minar con la computadora de casa. Hoy no: la minería de Bitcoin se hace con **ASIC**, equipos diseñados para hacer una sola cosa, calcular SHA-256, y nada más. Con una computadora común, una placa de video o un celular, la probabilidad de encontrar un bloque es prácticamente nula y el gasto de luz supera largamente cualquier ingreso.

Lo que distingue a un ASIC de otro es:

- **Potencia** (*hashrate* del equipo), medida en terahashes por segundo (TH/s).
- **Eficiencia**, medida en joules por terahash (J/TH): cuánta energía gasta por cada unidad de cálculo. Cuanto más bajo, mejor.
- **Precio y vida útil.** Los modelos nuevos dejan obsoletos a los viejos en pocos años, y cada halving acelera ese recambio.

Además, los equipos hacen mucho ruido, generan calor y necesitan una instalación eléctrica preparada para funcionar las 24 horas.

## Los pools de minería

Un minero chico podría pasar años sin encontrar un solo bloque. Para tener ingresos más parejos, casi todos se suman a un **pool**: un grupo que junta la potencia de muchos equipos y reparte las recompensas en proporción al trabajo que aportó cada uno, menos una comisión para el operador del pool.

Los pools concentran mucho poder de cálculo en pocos operadores, algo que se discute seguido en la comunidad. Igual, el operador de un pool no puede cambiar las reglas de Bitcoin: los nodos rechazan cualquier bloque que no las cumpla, y los mineros pueden cambiarse de pool en minutos si uno se porta mal.

## ¿Es rentable minar? De qué depende

No hay una respuesta única, porque la cuenta cambia todo el tiempo. Los factores que la definen son:

1. **Costo de la electricidad.** Es el gasto principal y el que más pesa. Por eso la minería se muda a donde la energía es barata o sobra.
2. **Eficiencia del equipo.** Un ASIC viejo puede dar pérdida con la misma tarifa con la que uno nuevo da ganancia.
3. **Precio de bitcoin.** Los ingresos se cobran en bitcoin y los costos se pagan en pesos o dólares: si el precio baja, el margen se achica o desaparece.
4. **Dificultad de la red.** Si entran más mineros, a cada uno le toca menos.
5. **Halving.** Cada cuatro años, más o menos, la recompensa se corta a la mitad de un día para el otro. Lo contamos en [halving de Bitcoin](/guias/halving-bitcoin-que-es-proximo).
6. **Costos fijos**: el equipo, la importación, la instalación, la refrigeración, el mantenimiento y la comisión del pool.

Existen calculadoras online que estiman el ingreso diario de un equipo con estos datos, pero son una foto del momento: no anticipan cambios de precio, de dificultad ni de tarifa. Si alguien te muestra una ganancia mensual "fija" con un equipo de minería, desconfiá.

## La energía: el gran debate

La prueba de trabajo consume mucha electricidad, y es intencional: ese gasto es lo que vuelve caro atacar la red. La crítica más común es el impacto ambiental. La respuesta habitual de la industria es que buena parte de la minería usa energía barata o que se desperdiciaría: excedentes de represas, parques eólicos o solares en horas de baja demanda, o gas que en los yacimientos se quema en antorchas porque no hay cómo transportarlo.

El Centro de Finanzas Alternativas de la Universidad de Cambridge publica una [estimación del consumo eléctrico de Bitcoin](https://ccaf.io/cbnsi/cbeci) que se actualiza en forma continua y es la referencia más citada en este debate. Otras redes, como Ethereum, dejaron la minería justamente por este tema: lo explicamos en [qué es Ethereum y cómo funciona](/guias/que-es-ethereum-como-funciona).

## Minar bitcoin en Argentina

**¿Es legal?** En Argentina no hay una ley que prohíba minar bitcoin. Es una actividad económica como otras: tiene que cumplir las normas generales (habilitaciones, instalación eléctrica, impuestos) y, si alguien la hace como negocio, conviene encuadrarla bien desde el principio.

**La luz es la clave.** En Argentina el costo de la energía depende del tipo de usuario, de la distribuidora y de la provincia, y los subsidios a la tarifa residencial se fueron recortando en los últimos años. Para un particular que conecta un equipo en su casa, los números rara vez cierran y además hay riesgos concretos: el consumo de un ASIC encendido todo el día puede superar el de toda la vivienda, sobrecargar la instalación y disparar la factura. Usar una conexión residencial para una actividad comercial, o conectarse en forma irregular, puede tener consecuencias con la distribuidora. Los emprendimientos que minan en serio suelen negociar contratos de energía industriales o instalarse junto a fuentes de energía propias.

**Impuestos.** Lo que se obtiene minando puede considerarse un ingreso gravado y, como cualquier otro bitcoin, la tenencia también puede tener que declararse. Los criterios generales están en la [página de ARCA sobre criptoactivos y Ganancias](${ARCA_GANANCIAS_URL}) y los explicamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca). Si vas a minar como actividad, consultá con un contador antes de arrancar.

**Comprar o minar.** Para la mayoría de las personas que quieren tener bitcoin, comprarlo sale más simple y más barato que minarlo: se compran fracciones con pesos en una plataforma inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) ante la [CNV](${CNV_PSAV_URL}). El paso a paso está en [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina), y la lista de plataformas en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv). Para guardarlo, mirá [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto).

## Cuidado: "minería en la nube" y apps para minar

La palabra minería es uno de los ganchos favoritos de las estafas cripto. Las señales de alerta más comunes:

- **"Minería en la nube" con rendimiento fijo.** Te ofrecen alquilar potencia de cálculo y cobrar un porcentaje diario o mensual garantizado. La minería real no da ingresos fijos: dependen del precio, la dificultad y la energía. Muchas de estas plataformas pagan las primeras semanas con la plata de los nuevos inversores y después desaparecen.
- **Apps para "minar bitcoin con el celular".** Un teléfono no puede minar bitcoin de forma útil. Esas apps suelen vivir de publicidad, pedir depósitos para "acelerar" la minería o no dejarte retirar nunca.
- **Referidos y niveles.** Si la ganancia depende de sumar gente, es una estructura piramidal.
- **Equipos usados a precio de ganga.** Fotos de máquinas que nunca llegan, o equipos obsoletos que no cubren ni la luz.

Si te ofrecen algo así, no deposites. Lo explicamos en detalle en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas), y podés consultar o denunciar ante la [CNV](${CNV_URL}) o la [Unidad Fiscal Especializada en Ciberdelincuencia (UFECI)](${UFECI_URL}).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es la minería de Bitcoin en pocas palabras?",
        answer:
          "Es el proceso por el que computadoras especializadas compiten para agregar el siguiente bloque de operaciones a la cadena de Bitcoin. El que lo logra cobra bitcoin recién creados más las comisiones de las operaciones, y ese trabajo es lo que protege el historial de la red.",
      },
      {
        question: "¿Cuánto gana un minero por bloque?",
        answer:
          "Desde el halving de abril de 2024, la recompensa es de 3,125 BTC por bloque más las comisiones de las operaciones incluidas. En el próximo halving, que se espera para 2028, la recompensa bajará a 1,5625 BTC.",
      },
      {
        question: "¿Se puede minar bitcoin con una computadora o un celular?",
        answer:
          "En la práctica, no. Hoy se mina con equipos ASIC diseñados solo para eso. Con una computadora común, una placa de video o un celular la probabilidad de encontrar un bloque es prácticamente nula y la luz cuesta más de lo que se podría ganar.",
      },
      {
        question: "¿Es legal minar bitcoin en Argentina?",
        answer:
          "Sí, no hay una ley que lo prohíba. Es una actividad económica que tiene que cumplir las normas generales: instalación eléctrica adecuada, condiciones del contrato con la distribuidora e impuestos ante ARCA.",
      },
      {
        question: "¿Conviene minar bitcoin en casa en Argentina?",
        answer:
          "Para la mayoría, no. El costo de la luz, el precio de los equipos, el ruido y el calor suelen hacer que no cierren los números, y un equipo encendido todo el día puede sobrecargar la instalación. Para tener bitcoin, comprarlo en una plataforma inscripta ante la CNV suele ser más simple.",
      },
      {
        question: "¿La minería en la nube es una estafa?",
        answer:
          "No toda, pero es uno de los ganchos más usados por las estafas. Si te prometen un rendimiento fijo diario o mensual, o te piden sumar referidos, es una señal de alerta: la minería real no da ingresos garantizados.",
      },
    ],
    related: [
      { href: "/guias/halving-bitcoin-que-es-proximo", label: "Halving de Bitcoin: qué es y cuándo es el próximo" },
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas con criptomonedas: cómo detectarlas" },
    ],
  },
  {
    slug: "que-son-las-stablecoins-usdt-usdc",
    title: "Qué son las stablecoins: USDT, USDC y DAI explicados para Argentina",
    shortTitle: "Qué son las stablecoins",
    description:
      "Qué es una stablecoin, cómo mantiene el valor de un dólar, en qué se diferencian USDT, USDC y DAI, qué riesgos tienen (reservas, desanclaje, congelamientos, redes) y cómo se usan en Argentina para ahorrar, cobrar o mandar plata.",
    updated: "2026-12-28",
    body: `Las **stablecoins** (monedas estables) son criptomonedas diseñadas para valer siempre lo mismo que otra moneda, casi siempre **un dólar estadounidense**. En Argentina son, por lejos, la cripto más usada: es lo que la gente compra cuando quiere dolarizarse desde el celular, cobrar un trabajo del exterior o mandar plata a otro país sin pasar por un banco. Esta guía explica qué son, cómo hacen para no moverse de precio, en qué se diferencian las más conocidas (USDT, USDC y DAI) y qué riesgos conviene entender antes de guardar ahorros en una de ellas.

## ¿Qué es una stablecoin?

Una stablecoin es un token que circula en una red blockchain, igual que bitcoin o ether, pero con una diferencia clave: **no busca subir ni bajar**. Su objetivo es copiar el valor de un activo de referencia. Si es una stablecoin en dólares, la idea es que 1 token valga 1 dólar hoy, mañana y dentro de un año.

Eso las vuelve útiles para cosas que con bitcoin son incómodas: pagar, ahorrar en dólares, mover plata entre plataformas o tener un "refugio" dentro del mundo cripto sin salir a pesos. Si querés entender primero cómo funciona una red como la de Bitcoin, arrancá por [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona).

## ¿Cómo mantienen el valor de un dólar?

No todas las stablecoins usan el mismo mecanismo. Hay tres grandes familias:

### 1. Respaldadas por reservas (las más usadas)

Una empresa emite un token por cada dólar que recibe y guarda reservas equivalentes: efectivo, depósitos y, sobre todo, letras del Tesoro de Estados Unidos de corto plazo. Cuando alguien devuelve tokens, la empresa los "quema" y entrega los dólares. Ese ida y vuelta (*emisión y rescate*) es lo que mantiene el precio cerca de 1: si en el mercado cotiza por debajo, a los grandes operadores les conviene comprarlo barato y rescatarlo a 1 dólar, y viceversa.

**USDT** (de la empresa Tether) y **USDC** (de Circle) funcionan así. La clave de este modelo es la confianza en el emisor: que las reservas existan, que sean de calidad y que se pueda rescatar cuando haga falta.

### 2. Respaldadas por otras criptomonedas

En lugar de dólares en un banco, el respaldo son otras criptos depositadas en contratos inteligentes, y en general **por más valor** que lo emitido (sobrecolateralización), para aguantar las bajas de precio. Si el respaldo cae demasiado, el sistema liquida posiciones en forma automática. El ejemplo clásico es **DAI**, creada por el proyecto MakerDAO sobre Ethereum (el proyecto pasó a llamarse Sky y lanzó una versión nueva llamada USDS, aunque DAI sigue circulando). Para entender los contratos inteligentes, mirá [qué es Ethereum y cómo funciona](/guias/que-es-ethereum-como-funciona).

### 3. Algorítmicas

Intentan sostener el precio solo con reglas de oferta y demanda, sin un respaldo equivalente. Son las más frágiles. El caso más recordado es **UST**, la stablecoin de Terra, que en mayo de 2022 perdió el anclaje y en pocos días pasó a valer centavos, arrastrando a miles de ahorristas en todo el mundo, también en Argentina. Desde entonces, la mayoría de las regulaciones no reconocen a este tipo como stablecoin "de pago".

## USDT, USDC y DAI: diferencias

| | USDT | USDC | DAI |
|---|---|---|---|
| Emisor | Tether (empresa privada) | Circle (empresa estadounidense) | Protocolo descentralizado (Maker / Sky) |
| Respaldo | Reservas: Tesoro de EE.UU., efectivo, otros activos | Reservas: efectivo y Tesoro de EE.UU. | Otras criptos depositadas en contratos |
| Transparencia | Informes periódicos de reservas | Informes mensuales de reservas | Datos públicos en la blockchain |
| Uso en Argentina | El más usado: lo que se llama "dólar cripto" | Muy usado, menos que USDT | Uso más chico, sobre todo en finanzas descentralizadas |

Tether publica sus informes de reservas en su [página de transparencia](https://tether.to/en/transparency/) y Circle hace lo mismo en la suya ([circle.com/transparency](https://www.circle.com/transparency)). Son informes de auditores contratados por las propias empresas: dan información útil, pero no equivalen a la garantía de un depósito bancario.

## ¿Qué riesgos tienen?

"Estable" no quiere decir "sin riesgo". Los principales:

- **Riesgo del emisor.** En las respaldadas por reservas dependés de que la empresa tenga lo que dice tener y de que pueda devolverlo. No hay un seguro de depósitos como en un banco.
- **Desanclaje.** Por momentos una stablecoin puede cotizar por debajo de 1 dólar. En marzo de 2023, cuando quebró el Silicon Valley Bank, USDC llegó a cotizar alrededor de 0,88 dólares durante un fin de semana porque parte de sus reservas estaba depositada ahí; volvió a 1 cuando se aclaró que esos fondos estaban a salvo.
- **Congelamientos.** Tether y Circle pueden **congelar** tokens en direcciones vinculadas a delitos o a pedido de autoridades. Es una herramienta contra el lavado y las estafas, pero también muestra que no son dinero "imparable" como bitcoin.
- **Red equivocada.** USDT y USDC existen en varias blockchains (Ethereum, Tron, Solana, BNB Chain, Polygon y otras). Si mandás por una red que la billetera o el exchange de destino no acepta, la plata se puede perder. Siempre confirmá la red antes de enviar: te lo explicamos paso a paso en [cómo enviar USDT sin perderlo](/guias/como-enviar-usdt-redes-trc20-bep20-erc20).
- **Riesgo de la plataforma.** Si tus stablecoins están en un exchange, dependés también de ese exchange. Por eso conviene usar uno inscripto ante la CNV y saber [cómo guardar tus cripto de forma segura](/guias/billetera-bitcoin-como-guardar-cripto).
- **Inflación del dólar.** Una stablecoin en dólares conserva el valor en dólares, no el poder de compra: si el dólar pierde valor, la stablecoin también.

## Promesas de rendimiento: cuidado

Muchas plataformas ofrecen "intereses" por dejar stablecoins depositadas. Ese rendimiento sale de prestar tus fondos a otros o de invertirlos, y eso tiene riesgo: en 2022 varias plataformas internacionales que pagaban intereses en stablecoins quebraron y congelaron los retiros de sus clientes. Si alguien te promete una tasa fija alta en dólares "sin riesgo", desconfiá. Las señales de alerta están en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas).

## Cómo se usan las stablecoins en Argentina

En Argentina las stablecoins cumplen varios papeles a la vez:

- **Ahorro en dólares.** Se compran con pesos, a cualquier hora y en montos chicos. El precio en pesos de USDT funciona como un tipo de cambio más; lo seguís en vivo en [dólar cripto hoy](/dolar-cripto).
- **Cobros del exterior.** Freelancers y trabajadores remotos cobran en USDT o USDC y después deciden cuándo y cuánto pasar a pesos. Cómo hacerlo sin errores, en [cobrar en cripto desde el exterior](/guias/cobrar-en-cripto-desde-el-exterior-freelancer).
- **Envíos de plata.** Mandar stablecoins a otro país cuesta, según la red, centavos o pocos dólares, y llega en minutos.
- **Puerta de entrada a otras cripto.** Muchos compran USDT primero y desde ahí pasan a bitcoin u otras monedas.

Para comprar con pesos, lo más seguro es hacerlo en una plataforma inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) ante la [CNV](${CNV_PSAV_URL}). El paso a paso está en [cómo comprar USDT en Argentina](/guias/como-comprar-usdt-en-argentina), la lista de plataformas en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv), y para volver a pesos tenés [cómo vender cripto y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

**Impuestos.** Las stablecoins son criptoactivos y siguen las mismas reglas generales que el resto: la tenencia puede tener que declararse y las ganancias por compraventa pueden estar gravadas. Los criterios están en la [página de ARCA sobre criptoactivos y Ganancias](${ARCA_GANANCIAS_URL}) y en la de [Bienes Personales](${ARCA_BIENES_URL}); los explicamos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca).

## Cómo se regulan en el mundo

Las stablecoins pasaron de ser un nicho a un tema de política monetaria. En la Unión Europea, el reglamento **MiCA** fija desde 2024 reglas para los emisores de stablecoins (reservas, autorización, derecho de rescate). En Estados Unidos, la ley **GENIUS**, firmada en julio de 2025, creó un marco federal para las stablecoins de pago: exige reservas líquidas uno a uno y controles sobre los emisores. Esas reglas importan también en Argentina, porque USDT y USDC son productos globales: cambios en sus emisores o en dónde pueden operar llegan rápido a las plataformas locales. Las novedades las cubrimos en la sección de [noticias sobre stablecoins](/categories/stablecoins).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es una stablecoin en pocas palabras?",
        answer:
          "Es una criptomoneda diseñada para valer siempre lo mismo que otra moneda, casi siempre un dólar estadounidense. A diferencia de bitcoin, no busca subir de precio: sirve para ahorrar en dólares, pagar o mover plata dentro del mundo cripto.",
      },
      {
        question: "¿Cuál es la diferencia entre USDT y USDC?",
        answer:
          "Las dos valen un dólar y están respaldadas por reservas, pero las emiten empresas distintas: USDT lo emite Tether y USDC lo emite Circle, una empresa estadounidense que publica informes mensuales de sus reservas. En Argentina USDT es el más usado y el que se toma como referencia del dólar cripto.",
      },
      {
        question: "¿Una stablecoin puede perder su valor?",
        answer:
          "Sí. Puede desanclarse por un tiempo, como USDC en marzo de 2023, o colapsar si su mecanismo falla, como UST de Terra en 2022. Las respaldadas por reservas de calidad son más estables, pero dependen de que el emisor tenga los fondos y pueda devolverlos.",
      },
      {
        question: "¿Es seguro ahorrar en USDT en Argentina?",
        answer:
          "Tiene riesgos distintos a los de un plazo fijo o dólares en el banco: depende del emisor, de la plataforma donde lo guardes y de no equivocarte de red al enviarlo. No tiene seguro de depósitos. Conviene usar plataformas inscriptas ante la CNV y no dejar todo en un solo lugar.",
      },
      {
        question: "¿Hay que declarar las stablecoins ante ARCA?",
        answer:
          "Son criptoactivos y siguen las reglas generales: la tenencia puede tener que declararse y las ganancias por compraventa pueden estar gravadas. Los criterios están en las páginas de ARCA sobre criptoactivos; si tenés dudas sobre tu caso, consultá con un contador.",
      },
      {
        question: "¿Qué red conviene usar para mandar USDT?",
        answer:
          "La que acepten tanto la plataforma de origen como la de destino. Las más usadas en Argentina son Tron y BNB Chain por sus comisiones bajas, y Ethereum, que es más cara. Si mandás por una red que el destino no acepta, la plata se puede perder.",
      },
    ],
    related: [
      { href: "/guias/como-comprar-usdt-en-argentina", label: "Cómo comprar USDT en Argentina" },
      { href: "/dolar-cripto", label: "Dólar cripto hoy" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas con criptomonedas: cómo detectarlas" },
    ],
  },
  {
    slug: "como-enviar-usdt-redes-trc20-bep20-erc20",
    title: "Cómo enviar USDT y cripto sin perderlos: redes TRC20, BEP20 y ERC20 explicadas",
    shortTitle: "Cómo enviar USDT: redes",
    description:
      "Qué red elegir para enviar USDT o bitcoin (TRC20, BEP20, ERC20, Lightning), cómo revisar la dirección, el memo y la comisión, cómo hacer un envío de prueba y qué hacer si te equivocaste de red.",
    updated: "2026-12-29",
    body: `Mandar USDT o bitcoin de una plataforma a otra es una de las operaciones más comunes en Argentina: de un exchange a una billetera propia, de una app a otra para conseguir mejor precio, o a alguien que te paga o te cobra. También es donde más plata se pierde por errores que no tienen vuelta atrás. La mayoría no son estafas: son envíos por la **red equivocada**, a una dirección mal copiada o sin el **memo** que pedía el destino. Esta guía explica qué es una red, en qué se diferencian TRC20, BEP20 y ERC20, y una rutina simple para que cada envío llegue.

## ¿Qué es la "red" cuando mandás cripto?

Una criptomoneda vive en una **blockchain** (cadena de bloques), un registro público donde quedan anotadas todas las transferencias. Bitcoin tiene la suya. Con las stablecoins es distinto: **USDT y USDC existen en varias blockchains a la vez**. El USDT de Tron, el de BNB Chain y el de Ethereum valen lo mismo (un dólar), pero son registros separados que no se hablan entre sí.

Por eso, cuando una plataforma te pregunta "¿por qué red querés enviar?", te está preguntando en qué registro se va a anotar la transferencia. La regla de oro es una sola: **la red de envío tiene que ser una que el destino acepte para esa moneda**. Si el destino solo recibe USDT por Tron y vos lo mandás por Ethereum, la plata sale de tu cuenta pero no aparece del otro lado.

Si querés entender cómo funciona una blockchain desde cero, arrancá por [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona); para las redes con contratos inteligentes, como Ethereum o BNB Chain, mirá [qué es Ethereum](/guias/que-es-ethereum-como-funciona).

## Los nombres que vas a ver: TRC20, BEP20, ERC20 y otros

Las plataformas suelen nombrar la red por el **estándar del token**, que es el formato técnico que usa cada blockchain:

| Nombre que ves | Blockchain | Cómo empieza la dirección | Comisión para pagar el envío |
|---|---|---|---|
| **TRC20** | Tron | Con la letra **T** | Se paga en TRX (o con "energía" de Tron) |
| **BEP20** (o BSC) | BNB Smart Chain | Con **0x** | Se paga en BNB |
| **ERC20** | Ethereum | Con **0x** | Se paga en ETH; suele ser la más cara |
| **Polygon**, **Arbitrum**, **Base** y otras | Redes compatibles con Ethereum | Con **0x** | Se paga en la moneda propia de cada red |
| **SOL / SPL** | Solana | Letras y números, sin 0x | Se paga en SOL |

Fijate en un detalle de la tabla que causa muchos errores: **BEP20, ERC20, Polygon, Arbitrum y Base usan direcciones con el mismo formato (0x…)**. Que la plataforma acepte la dirección no significa que la red sea la correcta. Una dirección de Tron, en cambio, empieza con T, así que si te pasan una dirección que empieza con T y vos elegiste ERC20, la mayoría de las apps te frenan antes.

Las comisiones cambian todo el tiempo según lo congestionada que esté cada red y lo que cobre cada plataforma por el retiro. Antes de confirmar, mirá **la comisión total y el monto que llega** en la pantalla de envío, no un número que leíste en otro lado.

## ¿Qué red conviene usar?

No hay una red "mejor" para todo. El orden para decidir es este:

1. **La que acepta el destino.** Es lo único innegociable. Mirá la pantalla de "depositar" o "recibir" de la plataforma o billetera de destino: ahí dice qué redes acepta para esa moneda.
2. **Entre las que coinciden, la más barata.** En Argentina, para USDT se usan mucho Tron (TRC20) y BNB Chain (BEP20) porque suelen tener comisiones bajas. Ethereum (ERC20) es la más establecida pero la más cara para montos chicos.
3. **La que vas a poder volver a mover.** Si mandás a una billetera propia (autocustodia), vas a necesitar un poco de la moneda de esa red para pagar el próximo envío: TRX en Tron, BNB en BNB Chain, ETH en Ethereum. Mucha gente recibe USDT en su billetera y después descubre que no lo puede mover porque no tiene con qué pagar la comisión.

Para guardar tus cripto fuera de un exchange, la guía de [billeteras y autocustodia](/guias/billetera-bitcoin-como-guardar-cripto) explica cómo elegir una y cuidar la frase de recuperación.

## Rutina de 6 pasos para que el envío llegue

1. **Copiá la dirección desde el destino, nunca de memoria ni de un chat viejo.** Abrí la pantalla de "recibir" o "depositar" de la plataforma de destino, elegí la moneda y la red, y copiá la dirección que te da para **esa red**.
2. **Elegí en el origen la misma red.** En la pantalla de retiro, la red tiene que coincidir exactamente con la que elegiste en el destino.
3. **Revisá el memo, tag o etiqueta.** Algunas monedas y algunas plataformas piden un dato extra además de la dirección (en XRP, XLM, TON o ciertas cuentas de exchanges se llama memo, tag o comentario). Si el destino lo pide y no lo ponés, el dinero llega a la cuenta general de la plataforma y recuperarlo depende de su soporte.
4. **Compará la dirección pegada con la original.** Mirá al menos los primeros y los últimos 4 a 6 caracteres. Hay programas maliciosos que cambian la dirección del portapapeles por la de un estafador.
5. **Mandá primero un monto chico de prueba.** Cuesta una comisión extra, pero si algo está mal perdés poco. Cuando la prueba aparece acreditada en el destino, mandá el resto.
6. **Guardá el identificador de la transacción (TxID o hash).** Con ese código podés seguir el envío en un explorador público de la red y es lo primero que te va a pedir el soporte si hay un problema.

## ¿Cuánto tarda en llegar?

Depende de la red y de cuántas **confirmaciones** exija el destino antes de acreditarte. En Tron o BNB Chain suele ser cuestión de minutos; en Ethereum también, aunque puede demorarse si la red está congestionada; en Bitcoin cada bloque sale cada 10 minutos en promedio y muchas plataformas piden varias confirmaciones, así que puede tardar de 10 minutos a más de una hora. A eso se suma el tiempo que tarde la plataforma de origen en procesar el retiro: algunas lo hacen al instante y otras revisan los retiros a mano.

Si pasó mucho más de lo normal, buscá el TxID en el explorador de la red: si figura como confirmado, el envío ya llegó a la dirección y la demora es del destino.

## ¿Y para mandar bitcoin?

Con bitcoin la confusión de redes es menor, pero existe:

- **Red Bitcoin (on-chain).** Las direcciones actuales suelen empezar con **bc1**, aunque también hay más viejas que empiezan con 1 o 3. Todas son válidas en la red Bitcoin.
- **Lightning Network.** Es una red de pagos rápida y barata que funciona sobre Bitcoin, pensada para montos chicos. En lugar de una dirección se usa una **factura** (empieza con *lnbc*) o una dirección con formato de mail. Solo podés pagar por Lightning si el origen y el destino lo soportan. Cómo funciona y cómo usarla está en [qué es Lightning Network](/guias/lightning-network-que-es-como-usarla).
- **"Bitcoin" en otras redes.** Algunas plataformas ofrecen retirar BTC por BNB Chain u otras redes: ahí no viaja bitcoin real sino un token que lo representa. Si el destino espera bitcoin en su red original, no lo va a recibir.

## Me equivoqué de red: ¿qué hago?

Primero, no mandes más plata para "probar". Después, depende de adónde fue:

- **Si mandaste a un exchange o billetera de una empresa** por una red que no acepta, escribile al soporte con el TxID, la moneda, la red usada y la dirección. Algunas plataformas pueden recuperar los fondos (a veces cobrando una comisión) y otras no; no tienen obligación de hacerlo.
- **Si mandaste a tu propia billetera** por una red compatible con Ethereum (BEP20 en lugar de ERC20, por ejemplo), muchas veces los fondos están a salvo: la misma frase de recuperación controla la dirección en todas esas redes, y alcanza con agregar la red correcta en la billetera para verlos.
- **Si mandaste a una dirección que no es de nadie o que tipeaste mal**, en general no hay forma de recuperarlo. Las transacciones en blockchain no se pueden revertir.

Desconfiá de cualquiera que te escriba ofreciendo "recuperar" fondos perdidos a cambio de un pago por adelantado: es una de las estafas más comunes después de un error. Las señales de alerta están en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas).

## Estafas que aprovechan los envíos

- **Envenenamiento de direcciones.** El estafador te manda una transferencia mínima desde una dirección que empieza y termina igual que una que usás seguido. Si después copiás la dirección desde tu historial, le mandás la plata a él. Por eso el paso 1 dice: siempre desde la pantalla de recibir del destino.
- **Comprobantes falsos.** En operaciones entre personas, nunca liberes cripto por una captura de pantalla: verificá que la plata esté acreditada en tu cuenta. Lo explicamos en [cómo vender cripto y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).
- **"Soporte" falso.** Nadie del soporte de una plataforma te va a pedir tu frase de recuperación ni que mandes cripto a una dirección para "validar" tu cuenta.

## Envíos y plataformas reguladas en Argentina

Si enviás desde o hacia una plataforma que opera en Argentina, conviene que esté inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) ante la [CNV](${CNV_PSAV_URL}); podés verificarlo en el [registro oficial](${CNV_REGISTRO_URL}) y en nuestra guía de [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv). Las plataformas reguladas tienen que cumplir normas contra el lavado de dinero, por eso es normal que te pidan identificar el destino de un retiro grande o que demoren un envío para revisarlo.

Mover cripto entre tus propias cuentas no es en sí una venta, pero tener cripto y ganar con su compraventa puede tener consecuencias impositivas. Los criterios están en la [página de ARCA sobre criptoactivos y Ganancias](${ARCA_GANANCIAS_URL}) y los resumimos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca).

Si todavía no tenés USDT, el paso anterior es [cómo comprar USDT en Argentina](/guias/como-comprar-usdt-en-argentina); para entender en qué se diferencian USDT, USDC y DAI, mirá [qué son las stablecoins](/guias/que-son-las-stablecoins-usdt-usdc). El precio en pesos lo seguís en vivo en [dólar cripto hoy](/dolar-cripto).

${DYOR}`,
    faq: [
      {
        question: "¿Qué red conviene para enviar USDT, TRC20 o BEP20?",
        answer:
          "La que acepte el destino para USDT. Si acepta las dos, elegí la que tenga menor comisión total en la pantalla de retiro. TRC20 (Tron) y BEP20 (BNB Chain) suelen ser más baratas que ERC20 (Ethereum), pero las comisiones cambian según la plataforma y el momento.",
      },
      {
        question: "¿Qué pasa si mando USDT por la red equivocada?",
        answer:
          "La plata sale de tu cuenta pero no se acredita en el destino. Si fue a un exchange, escribile al soporte con el TxID: algunas plataformas pueden recuperarlo y otras no. Si fue a tu propia billetera por una red compatible con Ethereum, muchas veces alcanza con agregar esa red en la billetera para ver los fondos.",
      },
      {
        question: "¿La dirección de BEP20 y ERC20 es la misma?",
        answer:
          "Tienen el mismo formato (empiezan con 0x) y en una billetera propia suele ser la misma dirección en las dos redes. Pero en un exchange no siempre: copiá la dirección de depósito para la red exacta que vas a usar y no asumas que sirve para otra.",
      },
      {
        question: "¿Qué es el memo o tag y cuándo hay que ponerlo?",
        answer:
          "Es un dato extra que algunas plataformas y monedas (como XRP, XLM o TON) usan para saber a qué cuenta acreditar el envío. Si la pantalla de depósito del destino muestra un memo o tag, tenés que copiarlo junto con la dirección; si no lo pide, se deja vacío.",
      },
      {
        question: "¿Por qué no puedo mover el USDT de mi billetera?",
        answer:
          "Porque cada envío paga una comisión en la moneda propia de la red: TRX en Tron, BNB en BNB Chain, ETH en Ethereum. Si tu billetera tiene USDT pero no tiene nada de esa moneda, no puede pagar el envío. Hay que conseguir un poco de esa moneda primero.",
      },
      {
        question: "¿Cuánto tarda un envío de cripto?",
        answer:
          "En Tron o BNB Chain suelen ser minutos; en Bitcoin, de 10 minutos a más de una hora según las confirmaciones que pida el destino. A eso se suma lo que tarde la plataforma de origen en procesar el retiro. Con el TxID podés seguirlo en un explorador público de la red.",
      },
    ],
    related: [
      { href: "/guias/que-son-las-stablecoins-usdt-usdc", label: "Qué son las stablecoins: USDT, USDC y DAI" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Billeteras: cómo guardar tus cripto" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas con criptomonedas: cómo detectarlas" },
    ],
  },
  {
    slug: "lightning-network-que-es-como-usarla",
    title: "Qué es Lightning Network y cómo usarla en Argentina: pagos con bitcoin rápidos y baratos",
    shortTitle: "Qué es Lightning Network",
    description:
      "Qué es la red Lightning de Bitcoin, cómo funcionan los canales de pago, qué son los sats y las facturas lnbc, cómo enviar y recibir paso a paso, qué billetera elegir, límites, riesgos y qué tener en cuenta en Argentina.",
    updated: "2026-12-30",
    body: `Mandar bitcoin "de verdad", en la red principal, puede tardar de 10 minutos a más de una hora y cuesta una comisión que en momentos de congestión no tiene sentido para un pago de unos pocos miles de pesos. **Lightning Network** nació para resolver eso: es una red de pagos que funciona **por encima de Bitcoin** y permite mandar montos chicos en segundos, con comisiones que suelen ser de centavos. En Argentina se usa para pagar entre personas, cobrar propinas, mover bitcoin entre una app y otra sin esperar confirmaciones y, en algunos comercios, para pagar con un código QR. Esta guía explica cómo funciona, cómo empezar a usarla y qué cuidados tener.

## ¿Qué es Lightning Network?

Lightning es una **segunda capa** de Bitcoin. La primera capa es la blockchain de Bitcoin, donde cada transacción queda anotada para siempre y la verifican miles de nodos en todo el mundo (si querés repasar cómo funciona, mirá [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona)). Esa seguridad tiene un costo: la red procesa una cantidad limitada de transacciones por bloque y cada una paga una comisión.

La idea de Lightning, propuesta en el [documento técnico de Joseph Poon y Thaddeus Dryja](${LIGHTNING_PAPER_URL}) y en funcionamiento desde 2018, es que no hace falta anotar cada pago en la blockchain. Dos personas (o una persona y un proveedor) pueden abrir un **canal de pago**, moverse saldo entre ellos todas las veces que quieran fuera de la cadena, y anotar en la blockchain solo el resultado final cuando cierran el canal. Lo que viaja por Lightning es **bitcoin real**, no un token que lo representa.

## ¿Cómo funcionan los canales de pago?

Pensalo como una cuenta compartida con reglas que nadie puede romper:

1. **Apertura.** Dos partes bloquean bitcoin en una dirección especial de la blockchain que solo se puede gastar con la firma de las dos. Esa es una transacción común de Bitcoin, con su comisión y su espera.
2. **Pagos dentro del canal.** Cada vez que una parte le paga a la otra, firman un nuevo reparto del saldo ("ahora vos tenés 60.000 sats y yo 40.000"). Eso no se publica: se intercambia al instante entre los dos.
3. **Cierre.** Cuando quieren terminar, publican en la blockchain el último reparto y cada uno recibe su parte. Si alguien intenta hacer trampa publicando un reparto viejo, el protocolo permite que la otra parte lo castigue quedándose con todo el saldo del canal.

Lo potente es que **no necesitás un canal directo con cada persona**. Los canales se conectan entre sí formando una red, y un pago puede saltar por varios nodos intermedios hasta llegar al destino. Cada salto está asegurado con un mecanismo criptográfico que hace que el pago llegue completo o no se mueva nada: un nodo intermedio no puede quedarse con la plata a mitad de camino. Por ese servicio, los nodos cobran una comisión muy chica.

## Sats, facturas y direcciones: el vocabulario que vas a ver

- **Sats (satoshis).** Es la unidad mínima de bitcoin: **1 bitcoin = 100.000.000 sats**. En Lightning casi todo se expresa en sats porque los montos son chicos. Podés ver cuánto vale un bitcoin en pesos en [precio de bitcoin hoy](/precio-bitcoin).
- **Factura (invoice).** Para cobrar, tu billetera genera una factura: un texto largo que empieza con **lnbc** (o un QR) que indica el monto, a quién se paga y un vencimiento. Quien paga la escanea y confirma. Cada factura sirve para un solo pago y suele vencer a los pocos minutos u horas.
- **Lightning Address.** Es una dirección con formato de mail (por ejemplo, nombre@dominio.com) que genera facturas automáticamente. Sirve para recibir sin tener que mandar una factura nueva cada vez.
- **Canal y liquidez.** Para **enviar** necesitás saldo de tu lado del canal; para **recibir**, necesitás que haya saldo del otro lado (lo que se llama "liquidez entrante"). Las billeteras modernas resuelven esto solas, a veces cobrando un cargo al recibir el primer pago.

## ¿Qué billetera usar? Custodia o autocustodia

Hay dos grandes tipos, y la diferencia importa más que la marca:

| | Billetera custodial | Billetera de autocustodia |
|---|---|---|
| ¿Quién controla el bitcoin? | La empresa que da el servicio | Vos, con tu frase de recuperación |
| Facilidad | Muy fácil: abrís la app y listo | Fácil, pero hay que guardar bien la frase |
| Canales | Los maneja la empresa | La billetera los abre por vos, a veces con un proveedor de liquidez |
| Riesgo principal | Que la empresa quiebre, congele cuentas o sea hackeada | Perder la frase de recuperación |
| Para qué conviene | Montos chicos, para probar o pagar seguido | Montos que no podés perder |

Muchos exchanges y apps que operan en Argentina permiten **depositar o retirar bitcoin por Lightning**: en ese caso usás Lightning en modo custodial, como si fuera una cuenta. Antes de usar una plataforma, verificá que esté inscripta como Proveedor de Servicios de Activos Virtuales en el [registro de la CNV](${CNV_REGISTRO_URL}); lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv).

La regla práctica es la misma que con cualquier cripto: **en una billetera custodial dejá solo lo que usás para pagar**, y lo que querés guardar a largo plazo, en autocustodia. Cómo elegir y cuidar una billetera está en [billeteras: cómo guardar tus cripto](/guias/billetera-bitcoin-como-guardar-cripto).

## Cómo recibir y enviar por Lightning, paso a paso

**Para recibir:**

1. Abrí tu billetera y tocá "Recibir". Si te da a elegir, elegí **Lightning** (no "Bitcoin on-chain").
2. Escribí el monto en sats o en pesos (la billetera convierte) y, si querés, una descripción.
3. Compartí el QR o el texto que empieza con *lnbc*, o pasá tu Lightning Address.
4. El pago aparece en segundos. Si la billetera avisa un cargo por "liquidez" o "apertura de canal" en el primer cobro, revisalo antes de aceptar: con montos muy chicos puede comerse una parte grande.

**Para enviar:**

1. Pedile al destinatario una factura Lightning o su Lightning Address.
2. En tu billetera, tocá "Enviar" y escaneá el QR o pegá el texto.
3. Revisá **el monto, la comisión y el vencimiento** antes de confirmar. Si la factura venció, pedí una nueva: no se puede pagar.
4. Confirmá. Si el pago no encuentra camino, falla y el saldo vuelve a tu billetera; no queda "perdido en el aire".

Un detalle clave: **una factura Lightning no es una dirección de Bitcoin**. Si una plataforma solo acepta depósitos on-chain (direcciones que empiezan con bc1, 1 o 3), no le podés mandar por Lightning, y al revés. Las diferencias entre redes y la rutina para no equivocarte están en [cómo enviar USDT y cripto sin perderlos](/guias/como-enviar-usdt-redes-trc20-bep20-erc20).

## Ventajas y límites

**Ventajas:**

- Pagos en segundos, sin esperar confirmaciones de bloques.
- Comisiones muy bajas, ideales para montos chicos.
- Más privacidad que on-chain: los pagos dentro de la red no quedan publicados uno por uno en la blockchain.
- Es bitcoin: lo podés pasar a la red principal cuando quieras (con su comisión).

**Límites:**

- **No es para montos grandes.** Cuanto más grande el pago, más difícil es encontrar canales con saldo suficiente. Para guardar o mover sumas importantes sigue siendo mejor la red principal.
- **Las billeteras de autocustodia piden más atención** que una app custodial: guardar la frase de recuperación y, en algunas, hacer copias de respaldo de los canales.
- **Abrir y cerrar canales cuesta** una comisión on-chain, que la billetera a veces te cobra de forma indirecta.
- **No todo el mundo la acepta.** Antes de pagar o cobrar, confirmá que las dos puntas soporten Lightning.

## Estafas y errores comunes

- **"Corré un nodo y ganá rendimientos fijos".** Operar un nodo Lightning genera comisiones de ruteo muy chicas y exige poner capital y conocimiento técnico. Quien te promete una ganancia fija por "alquilar tu liquidez" o "invertir en nodos" probablemente te está estafando. Las señales están en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas).
- **"Tokens Lightning" o "bitcoin Lightning" en otras redes.** Lightning no tiene token propio: lo que se mueve son sats de bitcoin. Desconfiá de cualquier moneda que se venda con ese nombre.
- **Facturas manipuladas.** Si cobrás o pagás por chat, revisá que el monto que muestra tu billetera al escanear sea el acordado. En ventas entre personas, nunca liberes nada hasta ver el pago acreditado.
- **Soporte falso.** Nadie del soporte de una billetera te va a pedir la frase de recuperación.

## Impuestos y regulación en Argentina

Usar Lightning no cambia la naturaleza de lo que tenés: siguen siendo bitcoin. Para ARCA, la tenencia y la ganancia por la venta de criptoactivos tienen el mismo tratamiento que si los movieras on-chain; los criterios están en la [página de ARCA sobre criptoactivos y Ganancias](${ARCA_GANANCIAS_URL}) y en la de [Bienes Personales](${ARCA_BIENES_URL}), y los resumimos en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca). Si cobrás por tu trabajo o vendés productos en bitcoin, esos ingresos también pueden tener consecuencias impositivas: consultá con un contador.

Las plataformas que ofrecen Lightning en el país están alcanzadas por las normas de la [CNV](${CNV_PSAV_URL}) para proveedores de activos virtuales, incluidas las reglas contra el lavado de dinero. Por eso es normal que te pidan identidad o que limiten montos.

Si todavía no tenés bitcoin, el primer paso es [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina); y si querés salir a pesos, mirá [cómo vender bitcoin y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es Lightning Network en pocas palabras?",
        answer:
          "Es una red de pagos que funciona sobre Bitcoin y permite mandar bitcoin en segundos y con comisiones muy bajas. En lugar de anotar cada pago en la blockchain, usa canales de pago entre usuarios y solo anota en la cadena la apertura y el cierre de esos canales.",
      },
      {
        question: "¿Lightning es bitcoin de verdad o un token?",
        answer:
          "Es bitcoin de verdad. Los canales se abren con bitcoin bloqueado en la red principal y los pagos mueven ese saldo. No existe un token propio de Lightning: desconfiá de cualquier moneda que se ofrezca con ese nombre.",
      },
      {
        question: "¿Cuánto cuesta mandar un pago por Lightning?",
        answer:
          "Las comisiones de ruteo suelen ser de pocos sats, mucho menos que una transacción on-chain. Lo que sí puede costar más es la apertura de un canal o el primer cobro en algunas billeteras, que cobran un cargo por darte liquidez. Mirá siempre la comisión que muestra la billetera antes de confirmar.",
      },
      {
        question: "¿Puedo mandar por Lightning a una dirección que empieza con bc1?",
        answer:
          "No directamente. Una dirección bc1 es de la red principal de Bitcoin y Lightning usa facturas (que empiezan con lnbc) o Lightning Address. Algunas billeteras hacen la conversión por vos con un intercambio interno, pero cobran la comisión on-chain correspondiente.",
      },
      {
        question: "¿Es segura una billetera Lightning?",
        answer:
          "Depende del tipo. En una custodial, la seguridad depende de la empresa que guarda los fondos, así que conviene dejar solo montos chicos. En una de autocustodia, el bitcoin es tuyo y lo crítico es guardar bien la frase de recuperación. Para montos grandes sigue siendo mejor la red principal y una billetera en frío.",
      },
      {
        question: "¿Hay que declarar lo que tengo en Lightning ante ARCA?",
        answer:
          "Sí, con los mismos criterios que cualquier tenencia de bitcoin: Lightning es solo otra forma de moverlo. Los detalles están en las páginas de ARCA sobre criptoactivos y en nuestra guía de cómo declarar cripto; si tenés dudas sobre tu caso, consultá con un contador.",
      },
    ],
    related: [
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
      { href: "/guias/billetera-bitcoin-como-guardar-cripto", label: "Billeteras: cómo guardar tus cripto" },
      { href: "/guias/como-enviar-usdt-redes-trc20-bep20-erc20", label: "Cómo enviar cripto sin perderla: redes" },
    ],
  },
  {
    slug: "que-es-blockchain-como-funciona",
    title: "Qué es blockchain y cómo funciona: la cadena de bloques explicada simple",
    shortTitle: "Qué es blockchain",
    description:
      "Qué es una blockchain o cadena de bloques, cómo funciona por dentro (bloques, hash, nodos y consenso), diferencias entre prueba de trabajo y de participación, cómo ver una transacción, usos reales, mitos y estafas en Argentina.",
    updated: "2026-12-31",
    body: `"Blockchain" se usa para todo: para explicar Bitcoin, para vender proyectos de inversión, para hablar de tokenizar inmuebles o de votar por internet. Detrás de la palabra hay una idea concreta y bastante simple: **un registro de movimientos que comparten miles de computadoras, que nadie controla solo y que no se puede borrar ni editar hacia atrás**. Esta guía explica cómo funciona, por qué es difícil de falsificar, para qué sirve de verdad y qué promesas conviene mirar con desconfianza.

## ¿Qué es una blockchain?

Una blockchain (en castellano, **cadena de bloques**) es una base de datos con tres características que la distinguen de una planilla o del sistema de un banco:

1. **Es compartida.** No hay un servidor central: cada participante de la red (cada **nodo**) guarda una copia completa o parcial del registro.
2. **Solo se agrega, no se borra.** Los datos nuevos se anotan en **bloques** que se pegan al final de la cadena. Lo que ya quedó anotado no se puede modificar sin que el resto de la red lo note.
3. **Las reglas las aplica el software.** Quién puede anotar, qué es válido y qué no lo deciden reglas públicas que todos los nodos verifican, no una empresa.

La primera blockchain que funcionó en la práctica es la de Bitcoin, descripta en el [documento de Satoshi Nakamoto](${BITCOIN_WHITEPAPER_URL}) y en marcha desde enero de 2009. Si querés el panorama de Bitcoin como moneda, mirá [qué es Bitcoin y cómo funciona](/guias/que-es-bitcoin-como-funciona); acá nos concentramos en la tecnología.

## ¿Cómo funciona, paso a paso?

Tomemos como ejemplo una transferencia de bitcoin:

1. **Firmás la operación.** Tu billetera arma un mensaje ("mando tanto de esta dirección a esta otra") y lo firma con tu **clave privada**. La firma prueba que sos el dueño sin revelar la clave.
2. **La operación se difunde.** Los nodos la reciben, verifican que la firma sea válida y que el saldo exista, y la dejan en una sala de espera (la *mempool*).
3. **Se arma un bloque.** Un participante agrupa operaciones pendientes en un bloque nuevo. En Bitcoin eso pasa, en promedio, cada 10 minutos.
4. **La red acepta el bloque.** El resto de los nodos lo revisa con las reglas del protocolo y, si todo está bien, lo suma al final de su copia de la cadena.
5. **Confirmaciones.** Cada bloque nuevo que se agrega después del tuyo es una "confirmación". Cuantas más, más difícil es revertir la operación. Por eso los exchanges esperan cierta cantidad antes de acreditarte un depósito.

## El "candado": hash y bloques encadenados

La pieza que hace que la cadena sea difícil de falsificar es el **hash**: una función matemática que toma cualquier dato y devuelve una huella de largo fijo. Si cambiás una sola coma del dato, la huella cambia por completo, y no hay forma práctica de fabricar un dato a medida para una huella dada.

Cada bloque guarda, además de sus operaciones, **el hash del bloque anterior**. Eso los encadena: si alguien quisiera retocar una operación vieja, cambiaría el hash de ese bloque, que ya no coincidiría con el que guarda el bloque siguiente, y así hasta el final. Para que el cambio "pase", tendría que rehacer todos los bloques posteriores y convencer a la mayoría de la red, que tiene otra copia. En una red grande y distribuida, eso es carísimo o directamente impracticable.

## ¿Quién decide qué bloque vale? Los mecanismos de consenso

Como no hay un administrador, la red necesita una regla para ponerse de acuerdo sobre quién agrega el próximo bloque. Las dos más usadas son:

| | Prueba de trabajo (*proof of work*) | Prueba de participación (*proof of stake*) |
|---|---|---|
| Ejemplo | Bitcoin | Ethereum (desde 2022) |
| Quién agrega bloques | Los mineros, que compiten con poder de cómputo | Los validadores, que dejan cripto en garantía |
| Qué arriesgan | Electricidad y equipos | La cripto que depositaron, que pueden perder si hacen trampa |
| Consumo de energía | Alto | Muy bajo |
| Crítica habitual | El gasto energético | Que quien tiene más monedas tiene más peso |

La prueba de trabajo es lo que se llama **minería**; la explicamos en detalle en [minería de Bitcoin: cómo funciona](/guias/mineria-de-bitcoin-como-funciona). La prueba de participación y el *staking* aparecen en [qué es Ethereum](/guias/que-es-ethereum-como-funciona).

## Blockchains públicas y privadas

- **Públicas (sin permiso).** Cualquiera puede leer el registro, mandar operaciones y sumar un nodo. Bitcoin, Ethereum, Tron o Solana son de este tipo. Son las que importan para las criptomonedas.
- **Privadas o "permisionadas".** Solo participan entidades autorizadas, por ejemplo un grupo de empresas o bancos. Sirven para coordinar registros entre organizaciones, pero no tienen la resistencia a la censura de una red pública: si los participantes se ponen de acuerdo, pueden cambiar las reglas.

Cuando un proyecto dice que "usa blockchain", vale la pena preguntar cuál y quién la controla.

## Cómo ver una transacción con tus propios ojos

Una ventaja concreta de las blockchains públicas es que **cualquiera puede verificar un movimiento** sin pedirle permiso a nadie. Para eso existen los exploradores de bloques: mempool.space o blockstream.info para Bitcoin, Etherscan para Ethereum, Tronscan para Tron, entre otros.

1. Copiá el **identificador de la transacción** (TxID o *hash*) que te muestra tu billetera o el exchange.
2. Pegalo en el buscador del explorador de **la misma red** por la que se envió.
3. Vas a ver el monto, las direcciones, la comisión, el bloque donde quedó y la cantidad de confirmaciones.

Es útil cuando un exchange dice que "no le llegó" un depósito o cuando alguien te asegura que ya te pagó: el explorador muestra si la operación existe y si está confirmada. Si mandaste por una red y buscás en otra, no la vas a encontrar; las diferencias entre redes están en [cómo enviar USDT y cripto sin perderlos](/guias/como-enviar-usdt-redes-trc20-bep20-erc20).

## ¿Para qué sirve, más allá de Bitcoin?

- **Dinero digital sin intermediarios:** bitcoin y otras criptomonedas.
- **Dólares digitales:** las stablecoins como USDT o USDC circulan en blockchains públicas; lo explicamos en [qué son las stablecoins](/guias/que-son-las-stablecoins-usdt-usdc).
- **Contratos inteligentes:** programas que se ejecutan solos en la cadena, base de las finanzas descentralizadas (DeFi), los NFT y muchos tokens.
- **Tokenización:** representar en un token un activo del mundo real, como un bono, una acción o una parte de un inmueble. Que exista el token no garantiza que el activo de respaldo exista o sea tuyo: eso depende de la empresa emisora y del marco legal.
- **Pagos rápidos sobre otra red:** las "segundas capas", como [Lightning Network](/guias/lightning-network-que-es-como-usarla), usan la blockchain como base y mueven pagos chicos por fuera.

## Mitos y verdades

- **"Blockchain es anónima."** Falso en la mayoría de los casos. Las redes públicas son **seudónimas**: las direcciones no tienen nombre, pero todos los movimientos son visibles para siempre. Cuando una dirección se vincula con una persona (por ejemplo, al retirar de un exchange que pidió tu documento), su historial se puede rastrear.
- **"Lo que está en la blockchain es verdad."** La cadena garantiza que el registro no se alteró, no que el dato sea cierto. Si alguien anota información falsa, queda anotada falsa para siempre.
- **"Blockchain no se puede hackear."** La cadena de una red grande es muy difícil de atacar, pero las billeteras, los exchanges, los puentes entre redes y los contratos mal programados sí se hackean. La mayoría de las pérdidas pasan ahí, no en el protocolo.
- **"Si algo usa blockchain, es una buena inversión."** La tecnología no dice nada sobre si un proyecto tiene valor.

## Estafas que usan la palabra "blockchain"

En Argentina se repiten ofertas de "inversión en blockchain" o "plataformas de *trading* con inteligencia artificial y blockchain" que prometen rendimientos fijos. La tecnología no genera ganancias por sí sola: **cualquier promesa de rentabilidad garantizada es una señal de alarma**. Otras señales: presión para entrar rápido, pagos por sumar referidos y retiros que se traban. Las reconocemos en detalle en [estafas con criptomonedas: cómo detectarlas](/guias/estafas-cripto-como-detectarlas), y si fuiste víctima podés denunciar ante la [UFECI del Ministerio Público Fiscal](${UFECI_URL}).

Antes de operar con cualquier empresa, verificá que esté inscripta como Proveedor de Servicios de Activos Virtuales en el [registro de la CNV](${CNV_REGISTRO_URL}); lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv). La [CNV](${CNV_URL}) también publica alertas sobre entidades no autorizadas.

## Blockchain e impuestos en Argentina

Que un movimiento esté en una blockchain no cambia cómo se declara: la tenencia y la venta de criptoactivos tienen el tratamiento que explica ARCA en sus páginas de [Ganancias](${ARCA_GANANCIAS_URL}) y [Bienes Personales](${ARCA_BIENES_URL}), resumido en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca). Y como los registros son públicos y los exchanges locales informan a las autoridades, pensar que una operación "no se ve" por estar en la cadena es un error.

Si querés dar el primer paso práctico, mirá [cómo comprar bitcoin en Argentina](/guias/como-comprar-bitcoin-en-argentina) y, después, [cómo guardar tus cripto en una billetera segura](/guias/billetera-bitcoin-como-guardar-cripto).

${DYOR}`,
    faq: [
      {
        question: "¿Qué es blockchain en palabras simples?",
        answer:
          "Es un registro de movimientos compartido entre miles de computadoras, donde los datos se agrupan en bloques encadenados que no se pueden borrar ni modificar hacia atrás. Nadie lo controla solo: las reglas las aplica el software y las verifican todos los participantes.",
      },
      {
        question: "¿Blockchain y Bitcoin son lo mismo?",
        answer:
          "No. Blockchain es la tecnología de registro y Bitcoin es la primera criptomoneda que la usó, con su propia cadena desde 2009. Hoy hay muchas otras blockchains, como Ethereum, Tron o Solana, con reglas y usos distintos.",
      },
      {
        question: "¿Por qué no se puede modificar una blockchain?",
        answer:
          "Porque cada bloque guarda la huella digital (hash) del anterior. Cambiar un dato viejo altera esa huella y rompe todos los bloques que siguen, y además habría que imponer el cambio sobre la copia que tiene el resto de la red. En una red grande eso es carísimo o impracticable.",
      },
      {
        question: "¿Las transacciones en blockchain son anónimas?",
        answer:
          "En general no. En las redes públicas las direcciones no tienen nombre, pero todos los movimientos quedan visibles para siempre. Si una dirección se vincula con una persona, por ejemplo a través de un exchange que pidió su documento, su historial se puede seguir.",
      },
      {
        question: "¿Cómo puedo ver si una transacción se hizo?",
        answer:
          "Con un explorador de bloques de la misma red por la que se envió: mempool.space para Bitcoin, Etherscan para Ethereum o Tronscan para Tron, por ejemplo. Pegás el identificador de la transacción (TxID) y ves el monto, las direcciones, la comisión y las confirmaciones.",
      },
      {
        question: "¿Invertir en un proyecto blockchain es seguro?",
        answer:
          "Que un proyecto use blockchain no dice nada sobre su calidad ni su riesgo. Desconfiá de cualquier promesa de rendimiento fijo o garantizado y verificá que la empresa esté registrada como PSAV en la CNV antes de operar. Esta guía no es asesoramiento financiero.",
      },
    ],
    related: [
      { href: "/guias/que-es-bitcoin-como-funciona", label: "Qué es Bitcoin y cómo funciona" },
      { href: "/guias/que-es-ethereum-como-funciona", label: "Qué es Ethereum y cómo funciona" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas cripto: cómo detectarlas" },
    ],
  },
  {
    slug: "cripto-e-inflacion-argentina",
    title: "Cripto e inflación en Argentina: qué protege, qué no y cómo medirlo",
    shortTitle: "Cripto e inflación",
    description:
      "Cómo se relacionan la inflación en pesos, las stablecoins y bitcoin: qué cubre cada uno, cómo calcular si le ganaste a la inflación con datos del INDEC, riesgos reales, impuestos y estafas que usan la inflación como gancho.",
    updated: "2027-01-01",
    body: `En Argentina la inflación no es un tema de economistas: es la razón por la que mucha gente se acercó a las criptomonedas. La pregunta "¿sirve la cripto para cuidarme de la inflación?" no tiene una respuesta única, porque depende de **qué cripto**, **por cuánto tiempo** y **contra qué moneda medís**. Esta guía ordena esas piezas, explica cómo hacer la cuenta con datos oficiales y marca los riesgos que casi nunca aparecen en las publicidades.

## ¿Qué es la inflación y cómo se mide?

La inflación es la suba generalizada y sostenida de los precios. Dicho al revés: es la **pérdida de poder de compra de la moneda**. Si los precios suben, con la misma cantidad de pesos comprás menos cosas.

En Argentina el dato oficial es el **Índice de Precios al Consumidor (IPC)** que publica el [INDEC](${INDEC_URL}) todos los meses. Ese índice sigue el precio de una canasta de bienes y servicios (alimentos, alquileres, transporte, salud, educación, etc.) y es la referencia que usan contratos, jubilaciones, bonos y créditos ajustables. La política monetaria y las tasas de referencia las define el [Banco Central (BCRA)](${BCRA_URL}).

Dos ideas para no confundirse:

- **Inflación mensual vs. anual.** Las tasas mensuales se *componen*: un 3 % por mes durante doce meses no da 36 % anual sino alrededor de 42,6 %, porque cada mes el aumento se aplica sobre precios que ya subieron.
- **Inflación en pesos vs. en dólares.** Los precios en Argentina se miden en pesos. Si el dólar sube menos que la inflación, algo que vale en dólares puede perder poder de compra en pesos aunque "no haya bajado".

## ¿Por qué los argentinos miran la cripto cuando sube la inflación?

Por tres motivos prácticos, más que ideológicos:

1. **Acceso al dólar digital.** Las **stablecoins** como USDT o USDC siguen el valor del dólar estadounidense y se compran desde el celular, en montos chicos y a cualquier hora. Por eso existe el "dólar cripto" que seguimos en [nuestra cotización en vivo](/dolar-cripto). Cómo funcionan por dentro está en [qué son las stablecoins](/guias/que-son-las-stablecoins-usdt-usdc).
2. **Emisión fija de bitcoin.** Bitcoin tiene un tope de 21 millones de unidades y un ritmo de emisión que baja a la mitad cada cuatro años aproximadamente (el [halving](/guias/halving-bitcoin-que-es-proximo)). Nadie puede imprimir más. Esa regla es la base del argumento de "reserva de valor".
3. **Costumbre de ahorrar fuera del peso.** Con décadas de inflación alta, muchas familias ya piensan sus ahorros en dólares. La cripto es, para muchos, una vía más para hacer eso.

## ¿Qué cubre y qué no cubre cada opción?

No es lo mismo tener pesos, stablecoins o bitcoin. Cada uno responde a un riesgo distinto y expone a otros:

| | Qué te cubre | A qué te expone |
|---|---|---|
| **Pesos sin rendimiento** | Nada frente a la inflación | Pérdida de poder de compra todos los meses |
| **Stablecoins (USDT, USDC)** | La devaluación del peso frente al dólar | La inflación *en dólares*, el riesgo del emisor y el de la plataforma donde las tengas |
| **Bitcoin** | A largo plazo, la emisión de cualquier moneda estatal (según el argumento de sus defensores) | Caídas fuertes de precio en semanas o meses, también medido en dólares |

Puntos clave:

- **Una stablecoin no le gana a la inflación argentina por sí sola.** Te protege de la suba del dólar, no de que los precios en pesos suban más rápido que el dólar. En períodos de "atraso cambiario", los precios en pesos pueden subir más que el dólar y una stablecoin pierde poder de compra local.
- **El dólar también tiene inflación.** Es mucho más baja que la argentina, pero existe: un dólar de hoy compra menos que uno de hace diez años.
- **Bitcoin es volátil.** Tuvo años de subas enormes y también caídas de más del 50 % desde máximos. Si necesitás la plata en pocos meses, podés tener que vender en un mal momento. Que haya protegido en un período no garantiza que lo haga en el próximo.

## ¿Cómo saber si le ganaste a la inflación? La cuenta paso a paso

La pregunta correcta no es "¿subió en pesos?" sino "¿hoy compro más o menos cosas que cuando empecé?". Para eso se compara con el IPC:

1. **Anotá cuántos pesos pusiste y cuándo.** Por ejemplo, el monto que usaste para comprar USDT o bitcoin.
2. **Anotá cuántos pesos vale hoy.** Tomá el precio de venta real (el que te paga la plataforma, con comisiones), no la cotización de referencia. En [precio de bitcoin hoy](/precio-bitcoin) y [dólar cripto](/dolar-cripto) se ven las puntas de compra y venta de varios exchanges.
3. **Buscá la inflación acumulada del período** en las series del IPC del INDEC.
4. **Calculá el rendimiento real:** (1 + rendimiento en pesos) ÷ (1 + inflación del período) − 1.

**Ejemplo con números inventados para ilustrar:** pusiste $100.000 y hoy, al vender, recibirías $130.000 (un 30 % más). Si la inflación del período fue del 25 %, el rendimiento real es 1,30 ÷ 1,25 − 1 = **4 %**. Si la inflación hubiera sido del 40 %, el resultado sería 1,30 ÷ 1,40 − 1 = **−7 %**: tendrías más pesos, pero comprarías menos.

Errores comunes al hacer la cuenta:

- Usar la cotización "de pantalla" en lugar de lo que realmente recibís al vender.
- Olvidarse de las comisiones de compra, venta, retiro y transferencia entre redes.
- Comparar períodos distintos (por ejemplo, rendimiento de un año contra inflación de once meses).
- Sacar conclusiones de un solo mes: con activos volátiles, el resultado cambia mucho según la fecha que elijas.

## Riesgos que la publicidad no cuenta

Protegerse de la inflación no sirve de nada si perdés el capital por otro lado. Los riesgos más concretos:

- **Riesgo de plataforma.** Si tus cripto están en un exchange, dependés de que esa empresa siga operando y respete los retiros. Antes de operar, verificá que esté inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) en el [registro de la CNV](${CNV_REGISTRO_URL}). Lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv).
- **Riesgo del emisor de la stablecoin.** Una stablecoin vale un dólar mientras el emisor mantenga reservas y la gente confíe en que puede canjearla. Ya hubo monedas "estables" que perdieron la paridad.
- **Riesgo de custodia propia.** Si guardás tus cripto en una billetera propia, nadie te las congela, pero si perdés la frase de recuperación nadie te las devuelve. Ver [billeteras: cómo guardar tus cripto](/guias/billetera-bitcoin-como-guardar-cripto).
- **Riesgo operativo.** Mandar por la red equivocada o a una dirección mal copiada puede hacer perder los fondos: repasá [cómo enviar USDT sin perderlo](/guias/como-enviar-usdt-redes-trc20-bep20-erc20).
- **Liquidez y spread.** Al convertir a pesos, la diferencia entre precio de compra y de venta puede comerse una parte del resultado, sobre todo en montos chicos o en momentos de tensión cambiaria. Cómo hacerlo paso a paso, en [cómo vender bitcoin y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

## La inflación como gancho de estafas

Como la inflación preocupa a todos, es el argumento favorito de los esquemas fraudulentos. Señales de alarma:

- Promesas de **rendimiento fijo mensual** "para ganarle a la inflación", sobre todo si es alto y sin riesgo.
- Pedidos de sumar gente para cobrar comisiones (estructura piramidal).
- Plataformas que no aparecen en el registro de la CNV o que solo atienden por WhatsApp o Telegram.
- Urgencia: "cupos limitados", "solo hoy", "antes del próximo dato de inflación".

Si algo de esto te pasa, revisá [estafas cripto: cómo detectarlas](/guias/estafas-cripto-como-detectarlas) y, si ya hubo una pérdida, podés denunciar ante la [UFECI del Ministerio Público Fiscal](${UFECI_URL}).

## ¿Qué pasa con los impuestos?

Tener o vender cripto tiene consecuencias impositivas en Argentina. La ganancia por la venta puede estar alcanzada por el [impuesto a las ganancias](${ARCA_GANANCIAS_URL}) y las tenencias al cierre del año pueden entrar en [bienes personales](${ARCA_BIENES_URL}), según tu situación y los montos. Un detalle importante para quien busca cubrirse de la inflación: **la ganancia impositiva se calcula en pesos nominales**, así que podés tener una "ganancia" para el fisco aunque en términos reales apenas hayas empatado. Los pasos generales están en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca); para tu caso puntual, consultá con un contador.

## En resumen

- La inflación se mide con el IPC del INDEC; cualquier comparación seria tiene que usar ese dato.
- Las stablecoins cubren la devaluación del peso, no necesariamente la inflación en pesos.
- Bitcoin tiene emisión fija pero precio muy volátil: el plazo importa tanto como el activo.
- El resultado real se calcula descontando la inflación y las comisiones, con lo que efectivamente recibís al vender.
- Ninguna cripto elimina el riesgo de plataforma, de custodia o de estafa.

${DYOR}`,
    faq: [
      {
        question: "¿Las criptomonedas protegen de la inflación en Argentina?",
        answer:
          "Depende de cuál y por cuánto tiempo. Las stablecoins como USDT siguen al dólar, así que cubren la devaluación del peso pero no necesariamente la inflación en pesos. Bitcoin tiene emisión fija, pero su precio es muy volátil y puede caer fuerte en meses. Ninguna garantiza ganarle a la inflación.",
      },
      {
        question: "¿Tener USDT es lo mismo que tener dólares?",
        answer:
          "Se parece en el valor, pero no en el riesgo. Un USDT sigue al dólar mientras su emisor mantenga reservas y la gente confíe en el canje, y además dependés de la plataforma o billetera donde lo guardes. No es un depósito bancario ni tiene garantía estatal.",
      },
      {
        question: "¿Cómo calculo si mi inversión en cripto le ganó a la inflación?",
        answer:
          "Dividí (1 + rendimiento en pesos) por (1 + inflación del período según el IPC del INDEC) y restá 1. Usá lo que realmente recibirías al vender, con comisiones incluidas, y el mismo período para ambos datos. Si el resultado es negativo, perdiste poder de compra aunque tengas más pesos.",
      },
      {
        question: "¿Dónde veo el dato oficial de inflación?",
        answer:
          "El INDEC publica todos los meses el Índice de Precios al Consumidor (IPC), con la variación mensual, interanual y acumulada del año, y series históricas para hacer tus propios cálculos.",
      },
      {
        question: "¿Bitcoin es una reserva de valor?",
        answer:
          "Es el argumento de sus defensores, basado en su oferta fija de 21 millones. Sus críticos señalan que su precio cae con frecuencia más del 50 % desde máximos, lo que lo hace poco confiable para plazos cortos. Es un debate abierto; esta guía no es asesoramiento financiero.",
      },
      {
        question: "¿Me ofrecen un rendimiento fijo en cripto para ganarle a la inflación, es confiable?",
        answer:
          "Desconfiá. Los rendimientos fijos y altos sin riesgo son la señal típica de estafas piramidales. Verificá que la empresa esté registrada como PSAV en la CNV y no sumes a otras personas a cambio de comisiones.",
      },
    ],
    related: [
      { href: "/guias/que-son-las-stablecoins-usdt-usdc", label: "Qué son las stablecoins: USDT, USDC y DAI" },
      { href: "/dolar-cripto", label: "Dólar cripto hoy" },
      { href: "/guias/estafas-cripto-como-detectarlas", label: "Estafas cripto: cómo detectarlas" },
    ],
  },
  {
    slug: "cobrar-en-cripto-desde-el-exterior-freelancer",
    title: "Cobrar en cripto desde el exterior siendo freelancer en Argentina",
    shortTitle: "Cobrar en cripto del exterior",
    description:
      "Cómo cobrar en USDT, USDC o bitcoin un trabajo para un cliente del exterior desde Argentina: qué pedirle al cliente, qué red usar, cómo evitar errores y estafas, cómo pasar a pesos y qué mirar con ARCA.",
    updated: "2027-01-02",
    body: `Cada vez más argentinos trabajan para clientes de otros países: programación, diseño, traducción, soporte, marketing, edición de video. Y muchos de esos clientes ofrecen pagar en **stablecoins** (USDT o USDC) o, menos seguido, en bitcoin. Para el freelancer tiene ventajas claras: el pago llega en minutos, cuesta poco y queda en dólares digitales hasta que decide qué hacer. Pero también tiene trampas propias: redes equivocadas, clientes falsos, plataformas sin registro y obligaciones impositivas que no desaparecen por cobrar en cripto. Esta guía ordena el proceso de punta a punta.

## ¿Por qué tantos freelancers cobran en cripto?

Los motivos más comunes son prácticos:

- **Velocidad.** Una transferencia de USDT por una red barata llega en minutos, también un domingo a la noche. Una transferencia bancaria internacional puede tardar días.
- **Costo.** La comisión de red suele ser de centavos o de pocos dólares, según la red. Las transferencias internacionales tradicionales y algunas plataformas de pago cobran bastante más entre comisiones y tipo de cambio.
- **Control.** La plata queda en dólares digitales y vos decidís cuándo y cuánto pasar a pesos, en lugar de que te conviertan automáticamente al recibir.
- **Clientes que ya operan así.** Muchas empresas del mundo cripto, y también startups de otros rubros, pagan directamente en stablecoins.

Si todavía no tenés claro qué es una stablecoin y qué riesgos tiene, empezá por [qué son las stablecoins: USDT, USDC y DAI](/guias/que-son-las-stablecoins-usdt-usdc).

## Antes del primer cobro: qué tenés que tener listo

1. **Un lugar donde recibir.** Puede ser una cuenta en un exchange o billetera local, o una billetera propia (autocustodia). Si vas a pasar a pesos seguido, conviene una plataforma inscripta como Proveedor de Servicios de Activos Virtuales (PSAV) en el [registro de la CNV](${CNV_REGISTRO_URL}); te lo explicamos en [exchanges registrados en la CNV](/guias/exchanges-registrados-cnv).
2. **Tu identidad validada.** Las plataformas registradas piden DNI y selfie por las normas contra el lavado de dinero. Hacelo antes de necesitar la plata, no el día del cobro.
3. **Seguridad activada.** Verificación en dos pasos con una app de autenticación (no SMS), contraseña única y, si la plataforma lo permite, lista blanca de direcciones para retiros.
4. **Un acuerdo escrito con el cliente.** Monto, moneda exacta (USDT no es lo mismo que USDC), red, fecha de pago y quién paga la comisión de envío. Un mail o un contrato simple alcanza, pero que esté por escrito.

## Paso a paso para cobrar sin errores

1. **Elegí la moneda y la red.** Confirmá con el cliente qué stablecoin manda y por qué red (por ejemplo TRC20, BEP20, ERC20, Polygon, Solana). La red tiene que ser **la misma** en la que tu plataforma acepta depósitos de esa moneda.
2. **Generá la dirección de depósito** en tu plataforma, eligiendo esa moneda y esa red. Cada red tiene su propio formato de dirección.
3. **Mandá la dirección por un canal confiable** y, si es la primera vez, pedí una **transferencia de prueba** chica. Recién cuando llegue, que envíe el resto.
4. **Esperá las confirmaciones.** Tu plataforma muestra el depósito como pendiente hasta que la red lo confirma. El cliente puede darte el identificador de la transacción (hash) para seguirla en un explorador de bloques.
5. **Guardá el comprobante.** Anotá fecha, monto, moneda, red, hash y a qué trabajo corresponde. Te va a servir para tus registros y para ARCA.

Si tenés dudas con las redes, el memo o qué hacer ante un envío equivocado, la guía [cómo enviar USDT: TRC20, BEP20 y ERC20](/guias/como-enviar-usdt-redes-trc20-bep20-erc20) lo explica con una tabla y ejemplos.

### ¿Y si el cliente quiere pagar en bitcoin?

Se puede, con dos diferencias importantes. Primero, **el precio de bitcoin se mueve**: si acordaste USD 500 y te llegan en bitcoin, lo que valga al pasar a pesos puede ser más o menos. Conviene acordar el monto en dólares y el precio de referencia al momento del envío. Segundo, para montos chicos la red principal puede ser cara o lenta; ahí se usa [Lightning Network](/guias/lightning-network-que-es-como-usarla), que permite cobrar en segundos con una factura.

## Errores que hacen perder plata

- **Red equivocada.** Es el error más común. Si el cliente manda por una red que tu plataforma no soporta para esa moneda, los fondos pueden quedar trabados o perderse. Siempre confirmá la red por escrito.
- **Dirección mal copiada o "envenenada".** Algunos estafadores mandan transferencias mínimas desde direcciones parecidas a las tuyas para que las copies del historial por error. Copiá siempre desde la pantalla de depósito, nunca del historial.
- **Confundir la moneda.** USDT y USDC son distintas; y hay tokens falsos con el mismo nombre. Verificá que el depósito aparezca acreditado en tu plataforma, no solo en una captura del cliente.
- **Dejar todo en una sola plataforma.** Si juntás meses de cobros en un solo lugar, dependés por completo de esa empresa. Evaluá mover una parte a una [billetera propia](/guias/billetera-bitcoin-como-guardar-cripto), entendiendo que ahí la responsabilidad de la frase de recuperación es tuya.

## Estafas típicas contra freelancers

El cobro en cripto atrae a estafadores que se hacen pasar por clientes. Señales de alarma:

- **Te pagan de más y piden que devuelvas la diferencia.** El pago original resulta falso o se revierte, y lo que devolviste sí sale de tu bolsillo.
- **Te piden instalar un programa o abrir un archivo** para "ver el proyecto" o "cobrar el adelanto". Puede ser software que roba contraseñas y billeteras.
- **Te piden tu frase de recuperación o tu clave** para "verificar la billetera". Ningún cliente legítimo la necesita: con la dirección de depósito alcanza.
- **"Plataformas de pago" desconocidas** que muestran un saldo a tu favor pero exigen que pagues una comisión para liberarlo.
- **Urgencia y presión** para aceptar condiciones antes de que puedas revisarlas.

Más casos y cómo verificar una plataforma, en [estafas cripto: cómo detectarlas](/guias/estafas-cripto-como-detectarlas). Si ya te pasó, podés denunciar ante la [UFECI del Ministerio Público Fiscal](${UFECI_URL}).

## Cómo pasar a pesos lo que cobraste

No hace falta convertir todo apenas llega. Muchos freelancers dejan una parte en stablecoins y venden lo que necesitan para gastos del mes. Para vender:

- **En la misma plataforma**, vendiendo USDT por pesos y retirando a una cuenta bancaria o billetera virtual **a tu nombre**.
- **Por P2P**, donde otra persona te transfiere los pesos. Suele pagar algo mejor, pero exige más cuidado: confirmá en tu banco que la plata llegó antes de liberar.

Compará el precio de venta real, con comisiones, en la [cotización del dólar cripto en vivo](/dolar-cripto). El paso a paso completo está en [cómo vender bitcoin o USDT y pasar a pesos](/guias/como-vender-bitcoin-y-pasar-a-pesos).

## ¿Qué pasa con los impuestos y ARCA?

Cobrar en cripto **no cambia** que estés prestando un servicio y obteniendo un ingreso. En general:

- **El trabajo se factura.** Si sos monotributista o responsable inscripto, un servicio prestado a un cliente del exterior se documenta como exportación de servicios (con factura electrónica de tipo "E"). Cómo encaja un cobro en cripto con tu categoría y con las normas cambiarias vigentes es algo que tiene que ver un contador con tu caso concreto.
- **La venta de la cripto también puede tener efectos.** Si la cripto sube entre que la cobrás y la vendés, esa diferencia puede estar alcanzada por el [impuesto a las ganancias](${ARCA_GANANCIAS_URL}).
- **Lo que tengas al cierre del año** puede entrar en [bienes personales](${ARCA_BIENES_URL}), según los montos y tu situación.
- **Los exchanges registrados informan** operaciones a los organismos de control. Llevar tus registros en orden te evita problemas.

Los pasos generales para declarar están en [cómo declarar cripto ante ARCA](/guias/como-declarar-cripto-arca). Las normas cambian seguido, así que confirmá siempre con fuentes oficiales y con un profesional.

## En resumen

- Acordá por escrito moneda, red, monto y fecha antes de trabajar.
- Recibí en una plataforma inscripta en la CNV o en una billetera propia que sepas manejar.
- Hacé una transferencia de prueba la primera vez y copiá la dirección siempre desde la pantalla de depósito.
- Nadie necesita tu frase de recuperación para pagarte.
- Guardá cada comprobante y consultá con un contador cómo facturar y declarar.

${DYOR}`,
    faq: [
      {
        question: "¿Es legal cobrar en cripto un trabajo del exterior desde Argentina?",
        answer:
          "Tener y usar criptomonedas no está prohibido en Argentina, pero el ingreso por tu trabajo sigue teniendo las mismas obligaciones: facturar el servicio y declarar ante ARCA. Cómo encaja el cobro en cripto con tu situación fiscal y cambiaria conviene revisarlo con un contador.",
      },
      {
        question: "¿Conviene cobrar en USDT o en USDC?",
        answer:
          "Las dos siguen al dólar y se usan para cobros. Lo importante es que tu plataforma acepte esa moneda en la red que usa el cliente y que puedas venderla fácil cuando necesites pesos. En Argentina USDT tiene más liquidez en la mayoría de las plataformas locales.",
      },
      {
        question: "¿Qué red le digo al cliente que use?",
        answer:
          "La que tu plataforma acepte para depósitos de esa moneda y que tenga comisiones bajas, por ejemplo TRC20, BEP20, Polygon o Solana si están disponibles. Confirmala por escrito y pedí una transferencia de prueba la primera vez.",
      },
      {
        question: "¿Tengo que facturar si me pagan en cripto?",
        answer:
          "Sí. Cobrar en cripto no cambia que estés prestando un servicio. Un servicio a un cliente del exterior se documenta en general como exportación de servicios con factura E. Los detalles dependen de si sos monotributista o responsable inscripto: consultá con un contador.",
      },
      {
        question: "Un cliente me pagó de más y me pide que le devuelva la diferencia, ¿qué hago?",
        answer:
          "Es una estafa típica. No devuelvas nada hasta verificar en tu plataforma que el depósito esté acreditado y confirmado, y desconfiá si el cliente insiste con urgencia. Ante la duda, cortá la relación y, si hubo pérdida, denunciá ante la UFECI.",
      },
      {
        question: "¿Cómo paso a pesos lo que cobré en USDT?",
        answer:
          "Vendiéndolo en una plataforma registrada y retirando a una cuenta a tu nombre, o por P2P. Compará el precio de venta real con comisiones incluidas antes de confirmar. No hace falta vender todo junto: podés hacerlo a medida que necesites pesos.",
      },
    ],
    related: [
      { href: "/guias/como-enviar-usdt-redes-trc20-bep20-erc20", label: "Cómo enviar USDT sin perderlo: TRC20, BEP20 y ERC20" },
      { href: "/guias/como-vender-bitcoin-y-pasar-a-pesos", label: "Cómo vender USDT o bitcoin y pasar a pesos" },
      { href: "/guias/como-declarar-cripto-arca", label: "Cómo declarar cripto ante ARCA" },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
