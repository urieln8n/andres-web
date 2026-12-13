import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { NOMBRE_FASE } from "@/lib/jefe-final";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = { title: "Jefe Final · Dashboard", robots: { index: false, follow: false } };

interface Partida { creado: string; tipo: string; fase: string | null; ia: string | null; truco: string | null }
interface Lead { id: string; name: string; email: string | null; whatsapp: string | null; service_interest: string | null; message: string | null; business_name: string | null; status: string; created_at: string }

async function cargar() {
  const db = getSupabaseAdmin();
  if (!db) return { partidas: [] as Partida[], leads: [] as Lead[], error: "Falta la conexión con Supabase." };
  const desde = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const [p, l] = await Promise.all([
    db.from("jefe_final_partidas").select("creado,tipo,fase,ia,truco").gte("creado", desde).order("creado", { ascending: false }).limit(10_000),
    db.from("leads").select("id,name,email,whatsapp,service_interest,message,business_name,status,created_at").eq("source", "jefefinal").order("created_at", { ascending: false }).limit(100),
  ]);
  const error = p.error ? (/jefe_final_partidas/.test(p.error.message) ? "La tabla de Jefe Final aún no existe en Supabase: hay que crearla una vez (supabase/migrations/007_jefe_final.sql)." : p.error.message) : l.error?.message || null;
  return { partidas: (p.data as Partida[]) || [], leads: (l.data as Lead[]) || [], error };
}

const fecha = (iso: string) => new Date(iso).toLocaleString("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function JefeFinalStats() {
  const { partidas, leads, error } = await cargar();
  const n = (tipo: string) => partidas.filter((x) => x.tipo === tipo).length;
  const pasos = [
    { nombre: "Visitas", v: n("visita") },
    { nombre: "Análisis", v: n("analisis") },
    { nombre: "Auditorías", v: n("auditoria") },
    { nombre: "Contactos", v: leads.filter((x) => Date.now() - new Date(x.created_at).getTime() < 30 * 86_400_000).length },
  ];
  const fases = new Map<string, { a: number; w: number; q: number }>();
  for (const x of partidas) {
    if (!x.fase) continue;
    const f = fases.get(x.fase) || { a: 0, w: 0, q: 0 };
    if (x.tipo === "analisis") f.a++;
    if (x.tipo === "win") f.w++;
    if (x.tipo === "quit") f.q++;
    fases.set(x.fase, f);
  }
  const trucos = partidas.filter((x) => x.tipo === "win" && x.truco).slice(0, 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Jefe Final</h1>
        <p className="mt-1 text-sm text-slate-500">
          Estadísticas de <Link href="/jefefinal" className="text-cyan-300 underline">andresrendon.com/jefefinal</Link> (30 días). Rescates, comunidad y Pro también aparecen en Leads con origen «jefefinal».
        </p>
      </div>

      {error && <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">{error}</div>}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {pasos.map((p) => (
          <div key={p.nombre} className="rounded-2xl border border-white/8 bg-white/[.03] p-4">
            <p className="text-sm text-slate-400">{p.nombre}</p>
            <p className="mt-1 text-3xl font-bold text-white">{p.v}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-[.15em] text-slate-400">Contactos (rescates, comunidad, Pro)</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-white/8">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/8 text-left"><th className="px-4 py-3 font-medium text-slate-500">Quién</th><th className="px-4 py-3 font-medium text-slate-500">Contacto</th><th className="px-4 py-3 font-medium text-slate-500">Qué quiere</th><th className="px-4 py-3 font-medium text-slate-500">Detalle</th><th className="px-4 py-3 font-medium text-slate-500">Cuándo</th></tr></thead>
            <tbody>
              {leads.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">Aún no hay contactos.</td></tr>}
              {leads.map((x, i) => (
                <tr key={x.id} className={i % 2 === 0 ? "bg-white/[.015]" : ""}>
                  <td className="px-4 py-3 text-white">{x.name}<span className="block text-xs text-slate-500">{x.business_name}</span></td>
                  <td className="px-4 py-3 text-slate-300">{x.whatsapp || x.email || "—"}</td>
                  <td className="px-4 py-3 text-cyan-300">{(x.service_interest || "").replace("Jefe Final · ", "")}</td>
                  <td className="px-4 py-3 text-slate-400">{x.message || "—"}</td>
                  <td className="px-4 py-3 text-slate-400">{fecha(x.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[.15em] text-slate-400">Por fase</h2>
          <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/8">
            {fases.size === 0 && <li className="px-4 py-3 text-sm text-slate-500">Aún no hay análisis.</li>}
            {[...fases.entries()].sort((a, b) => b[1].a - a[1].a).map(([fase, f]) => (
              <li key={fase} className="flex justify-between gap-3 px-4 py-3 text-sm">
                <span className="text-slate-300">{NOMBRE_FASE[fase] || fase}</span>
                <span className="text-slate-400">{f.a} análisis · <span className="text-emerald-300">{f.w} vencieron</span> · <span className="text-red-400">{f.q} lo dejaron</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[.15em] text-slate-400">Últimos trucos de los que vencieron</h2>
          <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/8">
            {trucos.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">Aún no hay trucos.</li>}
            {trucos.map((t, i) => <li key={i} className="px-4 py-3 text-sm text-slate-300">{t.truco}<span className="block text-xs text-slate-500">{NOMBRE_FASE[t.fase || ""] || ""} · {fecha(t.creado)}</span></li>)}
          </ul>
        </div>
      </section>
    </div>
  );
}
