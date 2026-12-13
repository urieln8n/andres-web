import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { AYUDAS, esFase, esIa, ipDe, limpio, permitido, senalesValidas } from "@/lib/jefe-final";

export const runtime = "nodejs";

const TIPOS = new Set(["visita", "analisis", "auditoria", "win", "quit"]);

// Visitas, análisis y final de cada partida (ganó o lo dejó). Sin datos personales.
export async function POST(request: Request) {
  if (!permitido(`partida:${ipDe(request)}`, 40, 10 * 60_000)) return NextResponse.json({ ok: false }, { status: 429 });
  const b = await request.json().catch(() => null);
  const tipo = b?.kind;
  if (!TIPOS.has(tipo)) return NextResponse.json({ error: "tipo" }, { status: 400 });
  if (tipo !== "visita" && !esFase(b.stage)) return NextResponse.json({ error: "fase" }, { status: 400 });

  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });

  const gana = tipo === "win";
  const { error } = await db.from("jefe_final_partidas").insert({
    tipo,
    fase: tipo === "visita" ? null : b.stage,
    ia: esIa(b.ai) ? b.ai : null,
    senales: senalesValidas(b.signals),
    dias: Math.max(0, Math.min(365, parseInt(b.days) || 0)),
    ayuda: gana && AYUDAS.includes(b.aid) ? b.aid : null,
    kit: gana ? limpio(b.kit, 80).replace(/[^\w./-]/g, "") || null : null,
    // En una auditoría, «truco» guarda la pieza más débil y «dias» la nota (0–14).
    truco: gana ? limpio(b.tip, 160) || null : tipo === "auditoria" ? limpio(b.tip, 20) || null : null,
  });
  if (error) {
    console.error("[jefe-final] insert partida", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
