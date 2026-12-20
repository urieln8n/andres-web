"use client";

import { useState } from "react";

// Pide la vista previa: guarda el contacto en el CRM (/api/leads, origen "instagram-ig")
// y abre WhatsApp con el mensaje ya escrito. Si el CRM falla, WhatsApp se abre igual.
export function VistaPreviaForm() {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const negocio = String(f.get("negocio") || "").trim();
    const enlace = String(f.get("enlace") || "").trim();
    const nombre = String(f.get("nombre") || "").trim();
    const telefono = String(f.get("telefono") || "").trim();
    if (negocio.length < 2 || nombre.length < 2 || telefono.replace(/\D/g, "").length < 9) {
      setError("Rellena el nombre de la barbería, tu nombre y un teléfono válido.");
      return;
    }
    setEnviando(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nombre,
          whatsapp: telefono,
          business_name: negocio,
          website: /^https?:\/\//.test(enlace) ? enlace : "",
          message: enlace,
          sector: "Barbería",
          main_problem: "Vista previa gratis de web + ficha de Google",
          service_interest: "Web + ficha de Google 290 €",
          source: "instagram-ig",
        }),
      });
    } catch {
      // Sin conexión con el CRM: seguimos a WhatsApp
    }
    const texto = `Hola Andrés, vengo de tu Instagram y quiero la vista previa gratis de la web de mi barbería.\nBarbería: ${negocio}\nEnlace: ${enlace || "—"}\nMe llamo ${nombre}.`;
    window.location.href = `/whatsapp?texto=${encodeURIComponent(texto)}`;
  }

  return (
    <form onSubmit={onSubmit} className="aais-form" noValidate>
      <h3 className="font-[family-name:var(--font-sora)] text-2xl text-[var(--marino)]">Pide tu vista previa gratis</h3>
      <p className="mt-2 text-sm leading-6 text-[#4A5573]">30 segundos. Al enviarlo se abre WhatsApp con tu petición ya escrita.</p>
      <label className="aais-label" htmlFor="negocio">Nombre de tu barbería</label>
      <input id="negocio" name="negocio" className="aais-input" autoComplete="organization" required />
      <label className="aais-label" htmlFor="enlace">Enlace a tu ficha de Google o tu Instagram</label>
      <input id="enlace" name="enlace" className="aais-input" placeholder="Pega aquí el enlace" inputMode="url" />
      <label className="aais-label" htmlFor="nombre">Tu nombre</label>
      <input id="nombre" name="nombre" className="aais-input" autoComplete="given-name" required />
      <label className="aais-label" htmlFor="telefono">Tu WhatsApp</label>
      <input id="telefono" name="telefono" className="aais-input" type="tel" autoComplete="tel" inputMode="tel" required />
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#B84A00]">{error}</p>}
      <button type="submit" disabled={enviando} className="aais-cta mt-6 w-full justify-center">
        {enviando ? "Abriendo WhatsApp…" : "Quiero mi vista previa gratis"}
      </button>
      <p className="mt-4 text-xs leading-5 text-[#4A5573]">
        Uso tus datos solo para preparar y enviarte la vista previa. <a href="/politica-privacidad" className="underline">Privacidad</a>.
      </p>
    </form>
  );
}
