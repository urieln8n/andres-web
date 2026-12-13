import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { esFase, ipDe, limpio, NOMBRE_FASE, permitido } from "@/lib/jefe-final";

export const runtime = "nodejs";

const SERVICIO: Record<string, string> = {
  rescate: "Jefe Final · Rescate 1:1",
  pro: "Jefe Final · Plan Pro (plazas fundadoras)",
  comunidad: "Jefe Final · Comunidad",
};

// Rescates 1:1 y apuntes a la comunidad o al Pro: entran al CRM (public.leads) con source 'jefefinal'.
export async function POST(request: Request) {
  if (!permitido(`rescate:${ipDe(request)}`, 6, 10 * 60_000)) {
    return NextResponse.json({ error: "Demasiados envíos seguidos. Prueba en unos minutos." }, { status: 429 });
  }
  const b = await request.json().catch(() => null);
  const tipo = typeof b?.tipo === "string" && SERVICIO[b.tipo] ? b.tipo : null;
  const nombre = limpio(b?.name, 60);
  const contacto = limpio(b?.contact, 100);
  if (!tipo || nombre.length < 2 || contacto.length < 6) return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
  if (b?.consent !== true) return NextResponse.json({ error: "Falta tu consentimiento" }, { status: 400 });

  const esEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto);
  const proyecto = limpio(b?.project, 140);
  const fase = esFase(b?.stage) ? NOMBRE_FASE[b.stage] : null;
  const riesgo = Math.max(0, Math.min(100, parseInt(b?.risk) || 0));
  const problema = limpio(b?.problem, 600);
  const resumen = [
    fase && `Fase: ${fase}`,
    typeof b?.ai === "string" && `IA: ${limpio(b.ai, 20)}`,
    tipo === "rescate" && `Riesgo: ${riesgo}%`,
    problema && `Problema: ${problema}`,
  ].filter(Boolean).join(" · ");

  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "No se pudo guardar ahora mismo." }, { status: 503 });

  const lead = {
    name: nombre,
    email: esEmail ? contacto : null,
    phone: esEmail ? "" : contacto,
    whatsapp: esEmail ? "" : contacto,
    business_name: proyecto || "Creador de app (Jefe Final)",
    sector: "Creador de apps con IA",
    main_problem: problema || fase || SERVICIO[tipo],
    goal: problema || fase || SERVICIO[tipo],
    service: SERVICIO[tipo],
    service_interest: SERVICIO[tipo],
    message: resumen || null,
    source: "jefefinal",
    status: "new",
  };
  const { data, error } = await db.from("leads").insert(lead).select("id").single();
  if (error || !data?.id) {
    console.error("[jefe-final] insert lead", error?.message);
    return NextResponse.json({ error: "No se pudo guardar. Inténtalo de nuevo." }, { status: 500 });
  }

  // Aviso inmediato a Andrés por el mismo webhook de n8n que usan los demás leads (si está configurado).
  const webhook = process.env.N8N_NEW_LEAD_WEBHOOK_URL || process.env.LEAD_WEBHOOK_URL;
  if (webhook) {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, lead_id: data.id, created_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => null);
  }

  return NextResponse.json({ ok: true });
}
