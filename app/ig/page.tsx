import Image from "next/image";
import localFont from "next/font/local";
import { createMetadata } from "@/lib/seo";
import { VistaPreviaForm } from "@/components/ig/vista-previa-form";

// Página de la oferta para Instagram (enlace de la bio → /ig).
// Marca Andrés AI Studio: azul marino, azul eléctrico, naranja solo en la llamada a la acción, crema.
// Sora solo en titulares; el texto usa la sans de la web.
const sora = localFont({ src: "../fonts/sora-700.woff2", weight: "700", display: "swap", variable: "--font-sora" });

export const metadata = {
  ...createMetadata({
    title: "Web + ficha de Google para tu barbería por 290 € + IVA | Andrés Rendón",
    description:
      "Web propia, ficha de Google completa y tus datos iguales en todas partes para tu barbería. Antes de pagar, te preparo gratis una vista previa con tu nombre y tus fotos.",
    path: "/ig",
  }),
  robots: { index: false, follow: true },
};

const WA = (t: string) => `/whatsapp?texto=${encodeURIComponent(t)}`;
const textoWA = "Hola Andrés, vengo de tu Instagram y quiero la vista previa gratis de la web de mi barbería.";

const incluye = [
  { n: "01", t: "Tu web", d: "Hecha para tu barbería: servicios y precios claros, fotos del local y del equipo, botón de WhatsApp y de reservar a un toque. Pensada para el móvil. Dominio a tu nombre y alojamiento el primer año." },
  { n: "02", t: "Tu ficha de Google", d: "Completa y al día: horario, servicios, fotos buenas, categorías y enlace a tu web. Es lo primero que ve quien busca «barbería cerca de mí»." },
  { n: "03", t: "Tus datos iguales en todas partes", d: "Reviso Google, Apple Maps, Instagram y las apps de reservas donde sales, y dejo el nombre, el teléfono, la dirección y la web iguales en todas." },
];

const faqs = [
  { q: "¿La vista previa me compromete a algo?", a: "No. Te la enseño en tu móvil y decides con calma. Si no te convence, no pagas nada y no te vuelvo a escribir si no quieres." },
  { q: "¿Qué tengo que aportar?", a: "El nombre de tu barbería y el enlace a tu ficha de Google o tu Instagram. Para la web final, tus fotos y unas pocas respuestas sobre servicios y precios. Los textos los escribo yo." },
  { q: "¿Puedo seguir usando Booksy, Fresha o Treatwell?", a: "Sí. La web lleva el botón a tu app de reservas actual. Si un día quieres que tus clientes reserven por WhatsApp, eso lo hace BarberíaOS, mi programa para barberías." },
  { q: "¿Y si luego quiero cambiar precios o fotos?", a: "El primer año los cambios pequeños van incluidos. Desde el segundo, con el mantenimiento anual." },
  { q: "¿Trabajas solo en Barcelona?", a: "Estoy en L'Hospitalet y trabajo con barberías de Barcelona y alrededores, en persona si hace falta. La web se puede hacer a distancia para cualquier sitio de España." },
];

export default function IgOfertaPage() {
  return (
    <div className={`${sora.variable} aais relative min-h-svh`}>
      {/* Cabecera mínima */}
      <header className="aais-wrap flex items-center justify-between py-5">
        <a href="/" className="flex items-center gap-3" aria-label="Andrés AI Studio, inicio">
          <Image src="/marca-aais.svg" alt="" width={36} height={36} priority />
          <span className="text-[15px] font-semibold text-[var(--crema)]">
            Andrés <span className="text-[var(--azul-texto)]">AI</span> Studio
          </span>
        </a>
        <a href={WA(textoWA)} className="aais-enlace text-sm">WhatsApp</a>
      </header>

      <main>
        {/* Portada */}
        <section className="aais-wrap pb-16 pt-8 sm:pt-14">
          <p className="aais-kicker">Para barberías y peluquerías</p>
          <h1 className="aais-h1 mt-4">
            Tu web, tu ficha de Google y tus datos al día, <span className="text-[var(--azul-texto)]">por 290 € + IVA.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--crema-suave)]">
            Antes de pagar nada, te preparo <strong className="text-[var(--crema)]">gratis</strong> una vista previa de la web con el nombre
            de tu barbería y tus fotos. La ves en tu móvil y, si te gusta, la terminamos. Si no, no pagas nada.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2" aria-label="Qué incluye">
            {["Web hecha para tu barbería", "Ficha de Google completa", "Tus datos iguales en todas partes", "Dominio y alojamiento el 1.er año"].map((x) => (
              <li key={x} className="aais-chip">{x}</li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <a href="#vista-previa" className="aais-cta">Quiero mi vista previa gratis</a>
            <a href="#ejemplo" className="aais-enlace">Ver un ejemplo</a>
          </div>
        </section>

        {/* Ejemplo real de vista previa */}
        <section id="ejemplo" className="aais-claro">
          <div className="aais-wrap py-16">
            <p className="aais-kicker aais-kicker--claro">Así es una vista previa</p>
            <h2 className="aais-h2 mt-3 text-[var(--marino)]">La que preparé para una barbería de Gràcia.</h2>
            <p className="mt-4 max-w-xl leading-7 text-[#4A5573]">
              Stylebuddhas tiene muy buenas reseñas en su app de reservas, pero no tenía web propia. Con sus datos públicos le preparé esta propuesta:
              servicios y precios claros, el barbero y el salón, y reservar o escribir por WhatsApp a un toque. Ábrela en tu móvil, que es como la ven tus clientes.
            </p>
            <a href="https://stylebuddhas.andresrendon.com" target="_blank" rel="noopener" className="aais-tarjeta mt-8 block max-w-md">
              <div className="relative aspect-[16/10] overflow-hidden rounded-t-[20px]">
                <Image src="/proyectos-stylebuddhas.webp" alt="Portada de la propuesta de web para Stylebuddhas" fill sizes="(max-width: 640px) 100vw, 448px" className="object-cover object-left-top" />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#4A5573]">Propuesta · Barbería · Gràcia (Barcelona)</p>
                <p className="mt-1 font-semibold text-[var(--marino)]">stylebuddhas.andresrendon.com ↗</p>
              </div>
            </a>
          </div>
        </section>

        {/* Qué incluye */}
        <section className="aais-wrap py-16">
          <p className="aais-kicker">Qué incluyen los 290 €</p>
          <h2 className="aais-h2 mt-3">Tres cosas que van juntas. Y las hago yo.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {incluye.map((i) => (
              <article key={i.n} className="aais-bloque">
                <p className="font-[family-name:var(--font-sora)] text-sm text-[var(--azul-texto)]">{i.n}</p>
                <h3 className="mt-2 text-xl font-semibold text-[var(--crema)]">{i.t}</h3>
                <p className="mt-2 leading-7 text-[var(--crema-suave)]">{i.d}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-[var(--crema-suave)]">Tú solo me mandas tus fotos y contestas unas pocas preguntas. Lista en 7 a 10 días desde que tengo tu material.</p>
        </section>

        {/* Precio */}
        <section className="aais-wrap pb-16">
          <p className="aais-kicker">Precio cerrado</p>
          <h2 className="aais-h2 mt-3">Sin sorpresas. Por escrito.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <article className="aais-bloque aais-bloque--azul">
              <p className="text-xs font-semibold uppercase tracking-[.14em]">Web + ficha + datos</p>
              <p className="mt-3 font-[family-name:var(--font-sora)] text-4xl">290 € <span className="text-lg">+ IVA</span></p>
              <p className="mt-2 leading-7">350,90 € con IVA. Pago único: la mitad al empezar y la otra mitad al entregar. Una ronda de cambios antes de publicar.</p>
            </article>
            <article className="aais-bloque">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--crema-suave)]">Desde el 2.º año</p>
              <p className="mt-3 font-[family-name:var(--font-sora)] text-4xl text-[var(--crema)]">120 € <span className="text-lg">+ IVA/año</span></p>
              <p className="mt-2 leading-7 text-[var(--crema-suave)]">Dominio, alojamiento, copias de seguridad, cambios de precios, fotos y textos, y tu ficha de Google al día.</p>
            </article>
            <article className="aais-bloque">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--crema-suave)]">Sin permanencia</p>
              <p className="mt-3 font-[family-name:var(--font-sora)] text-4xl text-[var(--crema)]">0 €</p>
              <p className="mt-2 leading-7 text-[var(--crema-suave)]">Si algún año no renuevas, te entrego la web y el dominio, y siguen a tu nombre.</p>
            </article>
          </div>
        </section>

        {/* Formulario */}
        <section id="vista-previa" className="aais-claro">
          <div className="aais-wrap grid gap-10 py-16 lg:grid-cols-2">
            <div>
              <p className="aais-kicker aais-kicker--claro">Sin compromiso</p>
              <h2 className="aais-h2 mt-3 text-[var(--marino)]">Antes de pagar nada, mira tu web.</h2>
              <ol className="mt-6 grid gap-4 text-[#1c2a52]">
                <li><strong>1.</strong> Me dejas el nombre de tu barbería y el enlace a tu ficha de Google o tu Instagram.</li>
                <li><strong>2.</strong> Preparo tu vista previa con tus fotos y te la envío en 72 horas laborables.</li>
                <li><strong>3.</strong> La ves en tu móvil y decides con calma. Si no te convence, no pagas nada.</li>
              </ol>
              <p className="mt-6 text-sm font-semibold text-[#4A5573]">Preparo 5 vistas previas por semana, por orden de llegada.</p>
            </div>
            <VistaPreviaForm />
          </div>
        </section>

        {/* Preguntas */}
        <section className="aais-wrap py-16">
          <h2 className="aais-h2">Las cosas claras.</h2>
          <div className="mt-6 grid gap-3">
            {faqs.map((f) => (
              <details key={f.q} className="aais-bloque group">
                <summary className="cursor-pointer list-none font-semibold text-[var(--crema)]">
                  {f.q} <span className="float-right text-[var(--azul-texto)] group-open:rotate-45 inline-block transition-transform">+</span>
                </summary>
                <p className="mt-3 leading-7 text-[var(--crema-suave)]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Cierre */}
        <section className="aais-wrap pb-24 text-center">
          <h2 className="aais-h2">Ninguna barbería sin su web.</h2>
          <p className="mx-auto mt-4 max-w-md text-[var(--crema-suave)]">Cuéntame cómo se llama la tuya y te preparo la vista previa gratis en 72 horas laborables.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <a href="#vista-previa" className="aais-cta">Pedir mi vista previa</a>
            <a href={WA(textoWA)} className="aais-enlace">Por WhatsApp</a>
          </div>
        </section>
      </main>

      <footer className="aais-wrap border-t border-[var(--linea)] py-8 text-sm text-[var(--crema-suave)]">
        Andrés Rendón · Andrés AI Studio · L&apos;Hospitalet de Llobregat ·{" "}
        <a href="/politica-privacidad" className="underline">Privacidad</a> · <a href="/aviso-legal" className="underline">Aviso legal</a>
      </footer>
    </div>
  );
}
