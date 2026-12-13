// Jefe Final: valores permitidos que comparten la página (public/jefefinal) y las rutas /api/jefe-final.
export const FASES = ["idea", "ui", "code", "deploy", "pay", "sell", "users"] as const;
export const IAS = ["claude", "chatgpt", "gemini", "otra"] as const;
export const SENALES = ["long", "err", "next", "switch", "new", "scope", "alone", "silence", "fear"] as const;
export const AYUDAS = ["kit", "video", "alt", "weak", "prompt"] as const;

export const esFase = (v: unknown): v is (typeof FASES)[number] => FASES.includes(v as never);
export const esIa = (v: unknown): v is (typeof IAS)[number] => IAS.includes(v as never);

// Texto de usuario: sin caracteres de control ni < >, y con tope de longitud.
export function limpio(valor: unknown, max: number) {
  return String(valor ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, max);
}

export function senalesValidas(valor: unknown) {
  return (Array.isArray(valor) ? valor : []).filter((s) => SENALES.includes(s as never)).join(",");
}

export const NOMBRE_FASE: Record<string, string> = {
  idea: "Idea y plan",
  ui: "Diseño / interfaz",
  code: "Código y errores",
  deploy: "Publicar online",
  pay: "Login, pagos y datos",
  sell: "Enseñarlo y venderlo",
  users: "Conseguir usuarios",
};

// Límite sencillo por IP (en memoria de cada instancia).
const usos = new Map<string, number[]>();
export function permitido(clave: string, maximo: number, ventanaMs: number) {
  const ahora = Date.now();
  const lista = (usos.get(clave) || []).filter((t) => ahora - t < ventanaMs);
  if (lista.length >= maximo) return false;
  lista.push(ahora);
  usos.set(clave, lista);
  if (usos.size > 5000) usos.clear();
  return true;
}

export function ipDe(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
}
