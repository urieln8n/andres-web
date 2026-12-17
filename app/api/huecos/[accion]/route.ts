import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

// Huecos (solo para Andrés): busca en Google con Serper y devuelve el top 10.
// Requiere la sesión del dashboard y la variable SERPER_KEY.
const PAISES = new Set(["es", "mx", "ar", "co", "cl", "pe"]);
const autorizado = () => {
  const esperado = process.env.ADMIN_DASHBOARD_PASSWORD;
  return Boolean(esperado && cookies().get("dashboard_auth")?.value === esperado);
};

async function serper(ruta: string, body: Record<string, unknown>) {
  const r = await fetch("https://google.serper.dev/" + ruta, {
    method: "POST",
    headers: { "X-API-KEY": process.env.SERPER_KEY as string, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!r.ok) throw new Error("serper " + r.status);
  return r.json();
}

export async function GET(_req: Request, { params }: { params: { accion: string } }) {
  if (params.accion !== "estado") return NextResponse.json({ error: "no-encontrado" }, { status: 404 });
  const sesion = autorizado();
  return NextResponse.json({ clave: sesion && Boolean(process.env.SERPER_KEY), sesion, configurada: Boolean(process.env.SERPER_KEY) });
}

export async function POST(request: Request, { params }: { params: { accion: string } }) {
  if (!autorizado()) return NextResponse.json({ error: "no-autorizado" }, { status: 401 });
  if (!process.env.SERPER_KEY) return NextResponse.json({ error: "Falta SERPER_KEY en las variables de entorno." }, { status: 503 });
  const b = await request.json().catch(() => null);

  if (params.accion === "sugerencias") {
    const q = String(b?.q || "").slice(0, 120);
    const gl = PAISES.has(b?.gl) ? b.gl : "es";
    if (!q) return NextResponse.json({ sugerencias: [] });
    try {
      const d = await serper("autocomplete", { q, gl, hl: "es" });
      return NextResponse.json({ sugerencias: (d.suggestions || []).map((s: { value?: string }) => s.value).filter(Boolean) });
    } catch (e) {
      return NextResponse.json({ error: String((e as Error).message) }, { status: 502 });
    }
  }

  if (params.accion === "analizar") {
    const lista = (Array.isArray(b?.busquedas) ? b.busquedas : [])
      .slice(0, 5)
      .map((x: { q?: string; gl?: string }) => ({ q: String(x?.q || "").slice(0, 120), gl: PAISES.has(String(x?.gl)) ? String(x?.gl) : "es" }))
      .filter((x: { q: string }) => x.q);
    const resultados = await Promise.all(
      lista.map(async ({ q, gl }: { q: string; gl: string }) => {
        try {
          const d = await serper("search", { q, gl, hl: "es", num: 10 });
          return {
            q,
            gl,
            paa: Boolean(d.peopleAlsoAsk && d.peopleAlsoAsk.length),
            org: (d.organic || []).slice(0, 10).map((o: { link: string; title?: string }) => [o.link, o.title || ""]),
          };
        } catch (e) {
          return { q, gl, paa: false, org: [], error: String((e as Error).message) };
        }
      })
    );
    return NextResponse.json({ resultados });
  }

  return NextResponse.json({ error: "no-encontrado" }, { status: 404 });
}
