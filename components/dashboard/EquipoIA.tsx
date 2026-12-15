"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type A = { id: string; nombre: string; rol: string; ejemplo: string };
type Turno = { agente: string; tarea: string; texto: string };

export function EquipoIA({ agentes }: { agentes: A[] }) {
  const [sel, setSel] = useState(agentes[0].id);
  const [tarea, setTarea] = useState("");
  const [contexto, setContexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [historial, setHistorial] = useState<Turno[]>([]);
  const [copiado, setCopiado] = useState(-1);
  const actual = agentes.find((a) => a.id === sel)!;

  async function pedir() {
    if (!tarea.trim() || cargando) return;
    setCargando(true);
    setError("");
    try {
      const r = await fetch("/api/equipo-ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agente: sel, tarea, contexto }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setHistorial((h) => [{ agente: sel, tarea, texto: d.texto }, ...h]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setCargando(false);
    }
  }

  function pasarA(id: string, t: Turno) {
    setSel(id);
    setContexto(t.texto);
    setTarea("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function copiar(i: number, texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(i);
      setTimeout(() => setCopiado(-1), 1500);
    } catch {}
  }

  const nombre = (id: string) => agentes.find((a) => a.id === id)?.nombre ?? id;

  return (
    <div className="space-y-6">
      <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {agentes.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setSel(a.id)}
            aria-pressed={a.id === sel}
            className={cn(
              "rounded-2xl border p-4 text-left transition-colors",
              a.id === sel ? "border-cyan-300/60 bg-cyan-300/10" : "border-white/8 bg-white/[.03] hover:border-white/20"
            )}
          >
            <p className="font-semibold text-white">Agente de {a.nombre.toLowerCase()}</p>
            <p className="mt-1 text-xs text-slate-400">{a.rol}</p>
          </button>
        ))}
      </section>

      <section className="rounded-2xl border border-white/8 bg-white/[.03] p-4 sm:p-6">
        <label htmlFor="tarea" className="text-sm font-semibold text-white">
          ¿Qué necesitas del agente de {actual.nombre.toLowerCase()}?
        </label>
        <textarea
          id="tarea"
          value={tarea}
          onChange={(e) => setTarea(e.target.value)}
          rows={3}
          placeholder={`Ej.: ${actual.ejemplo}`}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1024] p-3 text-base text-white placeholder:text-slate-600 focus:border-cyan-300/60 focus:outline-none"
        />
        <details className="mt-3" open={!!contexto}>
          <summary className="cursor-pointer text-sm text-slate-400">Contexto (opcional{contexto ? ": viene del agente anterior" : ""})</summary>
          <textarea
            value={contexto}
            onChange={(e) => setContexto(e.target.value)}
            rows={5}
            placeholder="Pega notas del cliente, precios, o deja lo que te pasó otro agente."
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1024] p-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-cyan-300/60 focus:outline-none"
          />
        </details>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={pedir}
            disabled={cargando || !tarea.trim()}
            className="min-h-[44px] rounded-full bg-cyan-300 px-6 font-semibold text-[#050816] disabled:opacity-50"
          >
            {cargando ? "Pensando…" : "Pedir al agente"}
          </button>
          {contexto && (
            <button type="button" onClick={() => setContexto("")} className="text-sm text-slate-400 underline">
              Quitar contexto
            </button>
          )}
          {error && <p className="text-sm text-amber-300">{error}</p>}
        </div>
      </section>

      {historial.map((t, i) => (
        <article key={i} className="rounded-2xl border border-white/8 bg-white/[.02] p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[.15em] text-cyan-300">Agente de {nombre(t.agente).toLowerCase()}</p>
          <p className="mt-1 text-sm text-slate-400">{t.tarea}</p>
          <div className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-100">{t.texto}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => copiar(i, t.texto)} className="min-h-[40px] rounded-full border border-white/15 px-4 text-sm text-white">
              {copiado === i ? "Copiado" : "Copiar"}
            </button>
            {agentes
              .filter((a) => a.id !== t.agente)
              .slice(0, 12)
              .map((a) => (
                <button key={a.id} type="button" onClick={() => pasarA(a.id, t)} className="min-h-[40px] rounded-full border border-white/10 px-3 text-xs text-slate-300 hover:border-cyan-300/50">
                  Pasar a {a.nombre.toLowerCase()}
                </button>
              ))}
          </div>
        </article>
      ))}
    </div>
  );
}
