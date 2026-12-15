import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { promptAgente } from "@/lib/equipo-ia";

export const runtime = "nodejs";

// Equipo IA (solo para Andrés): requiere la sesión del dashboard.
export async function POST(request: Request) {
  const esperado = process.env.ADMIN_DASHBOARD_PASSWORD;
  if (!esperado || cookies().get("dashboard_auth")?.value !== esperado) {
    return NextResponse.json({ error: "no-autorizado" }, { status: 401 });
  }
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Falta OPENAI_API_KEY en las variables de entorno." }, { status: 503 });

  const b = await request.json().catch(() => null);
  const system = promptAgente(String(b?.agente || ""));
  const tarea = String(b?.tarea || "").slice(0, 4000).trim();
  const contexto = String(b?.contexto || "").slice(0, 6000).trim();
  if (!system || !tarea) return NextResponse.json({ error: "Falta el agente o la tarea." }, { status: 400 });

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.6,
      messages: [
        { role: "system", content: system },
        { role: "user", content: contexto ? `Tarea: ${tarea}\n\nContexto (trabajo de otro agente o notas de Andrés):\n${contexto}` : `Tarea: ${tarea}` },
      ],
    }),
    signal: AbortSignal.timeout(45000),
  }).catch(() => null);

  if (!res?.ok) return NextResponse.json({ error: "La IA no ha respondido. Prueba otra vez." }, { status: 502 });
  const data = await res.json().catch(() => null);
  const texto = String(data?.choices?.[0]?.message?.content || "").trim();
  if (!texto) return NextResponse.json({ error: "Respuesta vacía. Prueba otra vez." }, { status: 502 });
  return NextResponse.json({ texto });
}
