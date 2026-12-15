import { NextResponse } from "next/server";
import { z } from "zod";
import { escanear } from "@/lib/escaner/escanear";

// Escáner web gratis: solo la dirección de la web, sin datos personales. No guarda nada.
export const runtime = "nodejs";
export const maxDuration = 60;

const entrada = z.object({ web: z.string().trim().min(4, "Escribe la dirección de la web").max(300) });

// Freno básico por IP (por instancia): 8 escaneos cada 10 minutos
const usos = new Map<string, number[]>();
function demasiadas(ip: string) {
  const ahora = Date.now();
  const lista = (usos.get(ip) || []).filter((t) => ahora - t < 10 * 60_000);
  lista.push(ahora);
  usos.set(ip, lista);
  return lista.length > 8;
}

export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (demasiadas(ip)) return NextResponse.json({ error: "Has hecho muchos escaneos seguidos. Prueba en unos minutos." }, { status: 429 });
  const parsed = entrada.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Datos no válidos" }, { status: 400 });
  try {
    return NextResponse.json(await escanear(parsed.data.web));
  } catch (error) {
    const tiempo = error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
    return NextResponse.json({ error: tiempo ? "La web ha tardado demasiado en responder." : error instanceof Error ? error.message : "No se pudo analizar la web." }, { status: 422 });
  }
}
