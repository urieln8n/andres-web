import { NextResponse } from "next/server";
import { ipDe, limpio, permitido } from "@/lib/jefe-final";

export const runtime = "nodejs";

// «Un jefe más débil»: divide el atasco en 3 pasos de menos de 30 minutos con OpenAI.
export async function POST(request: Request) {
  if (!permitido(`dividir:${ipDe(request)}`, 10, 10 * 60_000)) return NextResponse.json({ error: "limite" }, { status: 429 });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "sin-ia" }, { status: 503 });

  const b = await request.json().catch(() => null);
  const proyecto = limpio(b?.project, 140) || "una app";
  const fase = limpio(b?.stage, 40);
  const jefe = limpio(b?.boss, 160);
  const ia = limpio(b?.ai, 30);

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.5,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Eres un mentor cercano para personas que crean apps con IA y se atascan. Escribes en español de España, frases cortas y concretas, sin relleno ni consejos genéricos como 'revisa la documentación'. Cada paso dice exactamente qué hacer y cómo saber que está hecho.",
        },
        {
          role: "user",
          content: `Proyecto: ${proyecto}. Fase atascada: ${fase}. Problema: ${jefe}. Trabaja con: ${ia}.\nDevuelve JSON {"pasos":["...","...","..."],"consejo":"..."}: 3 pasos de menos de 30 minutos cada uno, en orden, y un consejo de una frase para no abandonar.`,
        },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);

  if (!res?.ok) return NextResponse.json({ error: "ia" }, { status: 502 });
  try {
    const data = await res.json();
    const m = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    const pasos = (Array.isArray(m.pasos) ? m.pasos : []).slice(0, 3).map((p: unknown) => limpio(p, 220)).filter(Boolean);
    if (!pasos.length) throw new Error("vacío");
    return NextResponse.json({ pasos, consejo: limpio(m.consejo, 220) });
  } catch {
    return NextResponse.json({ error: "ia" }, { status: 502 });
  }
}
