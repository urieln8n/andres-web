import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { esFase, SENALES } from "@/lib/jefe-final";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Fila { tipo: string; senales: string; dias: number; ayuda: string | null; kit: string | null; truco: string | null; ia: string | null }

// Lo que la comunidad ha aprendido de una fase: victorias, abandonos, ayudas, kits, trucos y señales.
export async function GET(request: Request) {
  const fase = new URL(request.url).searchParams.get("stage");
  if (!esFase(fase)) return NextResponse.json({ error: "stage" }, { status: 400 });
  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "sin-db" }, { status: 503 });

  const { data, error } = await db
    .from("jefe_final_partidas")
    .select("tipo,senales,dias,ayuda,kit,truco,ia")
    .eq("fase", fase)
    .in("tipo", ["win", "quit"])
    .order("id", { ascending: false })
    .limit(2000);
  if (error) return NextResponse.json({ error: "db" }, { status: 500 });

  const filas = (data as Fila[]) || [];
  const wins = filas.filter((f) => f.tipo === "win");
  const quits = filas.filter((f) => f.tipo === "quit");
  const media = (l: Fila[]) => (l.length ? l.reduce((a, f) => a + (f.dias || 0), 0) / l.length : null);
  const contar = (l: (string | null)[]) => {
    const m = new Map<string, number>();
    for (const v of l) if (v) m.set(v, (m.get(v) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const frecuencia = (l: Fila[], s: string) => (l.length ? l.filter((f) => f.senales.split(",").includes(s)).length / l.length : null);
  const signals = Object.fromEntries(SENALES.map((s) => [s, { win: frecuencia(wins, s), quit: frecuencia(quits, s) }]));

  return NextResponse.json({
    stage: fase,
    wins: wins.length,
    quits: quits.length,
    winDays: media(wins),
    quitDays: media(quits),
    aids: contar(wins.map((f) => f.ayuda)).map(([aid, n]) => ({ aid, n })),
    kits: contar(wins.map((f) => f.kit)).slice(0, 5).map(([kit, n]) => ({ kit, n })),
    tips: wins.filter((f) => f.truco).slice(0, 6).map((f) => ({ tip: f.truco, ai: f.ia })),
    signals,
  });
}
