// Escáner web gratis (andresrendon.com/escaner): seguridad, cookies y velocidad.
// Solo comprobaciones pasivas sobre la respuesta pública de la portada: no ejecuta JavaScript,
// no prueba vulnerabilidades y no envía nada a la web analizada más allá de una visita normal.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { ipPrivada, normalizarUrl } from "@/lib/aeo/analizar";

export type Estado = "bien" | "mejorable" | "mal";
export interface Comprobacion { id: string; titulo: string; estado: Estado; detalle: string }
export interface Bloque { id: "seguridad" | "privacidad" | "velocidad"; nombre: string; nota: number; comprobaciones: Comprobacion[] }
export interface ResultadoEscaner { url: string; dominio: string; nota: number; bloques: Bloque[]; fecha: string }

const UA = "Mozilla/5.0 (compatible; EscanerAndresAIStudio/1.0; +https://andresrendon.com/escaner)";

async function comprobarHost(host: string) {
  if (isIP(host)) { if (ipPrivada(host)) throw new Error("Esa dirección no es una web pública"); return; }
  const ips = await lookup(host, { all: true }).catch(() => { throw new Error("No encuentro esa web. Revisa la dirección."); });
  if (!ips.length || ips.some((r) => ipPrivada(r.address))) throw new Error("Esa dirección no es una web pública");
}

interface Descarga { status: number; url: URL; html: string; ms: number; cabeceras: Headers; cookies: string[]; saltos: URL[] }

async function descargar(inicial: URL, ms = 9000): Promise<Descarga> {
  let actual = inicial;
  const saltos: URL[] = [];
  const cookies: string[] = [];
  const inicio = Date.now();
  for (let n = 0; n < 6; n++) {
    await comprobarHost(actual.hostname);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(actual, { redirect: "manual", signal: ctrl.signal, headers: { "user-agent": UA, accept: "text/html,*/*;q=0.5", "accept-language": "es-ES,es;q=0.9" } });
      cookies.push(...(res.headers.getSetCookie?.() || []));
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        saltos.push(actual);
        actual = normalizarUrl(new URL(loc, actual).href);
        continue;
      }
      const lector = res.body?.getReader();
      let bytes = 0; const trozos: Uint8Array[] = [];
      if (lector) {
        for (;;) {
          const { done, value } = await lector.read();
          if (done || !value) break;
          bytes += value.length; trozos.push(value);
          if (bytes > 2_500_000) { await lector.cancel(); break; }
        }
      }
      return { status: res.status, url: actual, html: new TextDecoder().decode(Buffer.concat(trozos)), ms: Date.now() - inicio, cabeceras: res.headers, cookies, saltos };
    } finally { clearTimeout(t); }
  }
  throw new Error("La web redirige demasiadas veces");
}

const RASTREADORES: [RegExp, string][] = [
  [/googletagmanager\.com\/gtag|google-analytics\.com|gtag\(\s*['"]config/i, "Google Analytics"],
  [/googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/i, "Google Tag Manager"],
  [/connect\.facebook\.net|fbq\(\s*['"]init/i, "Píxel de Meta"],
  [/analytics\.tiktok\.com|ttq\.load/i, "Píxel de TikTok"],
  [/static\.hotjar\.com|hotjar/i, "Hotjar"],
  [/clarity\.ms/i, "Microsoft Clarity"],
  [/snap\.licdn\.com|linkedin\.com\/insight/i, "LinkedIn Insight"],
  [/googleadservices\.com|googlesyndication\.com|AW-\d{6,}/i, "Google Ads"],
];
const GESTORES_COOKIES = /cookiebot|onetrust|cookielaw|complianz|cookieyes|cookie-law-info|iubenda|tarteaucitron|klaro|borlabs|cookie-notice|cookiehub|usercentrics|didomi|consentmanager|termly|osano|axeptio|quantcast|cmplz|real-cookie-banner|gdpr-cookie|moove_gdpr|cookie-consent|cookieconsent/i;
const COOKIES_TECNICAS = /^(PHPSESSID|JSESSIONID|ASP\.NET_SessionId|wordpress_test_cookie|wp-wpml|__cf_bm|cf_clearance|__cfruid|_cfuvid|XSRF-TOKEN|csrftoken|laravel_session|AWSALB|AWSALBCORS|__Host-|__Secure-|cookielawinfo|cmplz_|CookieConsent|pll_language|woocommerce_|wp_woocommerce_session|store_)/i;
const SPAM = /casino|apuestas|bet\b|betting|poker|slot|viagra|cialis|porn|xxx|escort|préstamo rápido|payday|loan|crypto ?casino|bc ?game/i;

const nota = (c: Comprobacion[]) => {
  if (!c.length) return 100;
  const puntos = c.reduce((s, x) => s + (x.estado === "bien" ? 1 : x.estado === "mejorable" ? 0.5 : 0), 0);
  return Math.round((puntos / c.length) * 100);
};

async function pagespeed(url: string): Promise<{ rendimiento: number; lcp?: string } | null> {
  const clave = process.env.PAGESPEED_API_KEY;
  const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=performance${clave ? `&key=${clave}` : ""}`;
  try {
    const r = await fetch(api, { signal: AbortSignal.timeout(28_000) });
    if (!r.ok) return null;
    const d: any = await r.json();
    const score = d?.lighthouseResult?.categories?.performance?.score;
    if (typeof score !== "number") return null;
    return { rendimiento: Math.round(score * 100), lcp: d?.lighthouseResult?.audits?.["largest-contentful-paint"]?.displayValue };
  } catch { return null; }
}

export async function escanear(entrada: string): Promise<ResultadoEscaner> {
  const pedida = normalizarUrl(entrada);
  const [d, psi] = await Promise.all([descargar(pedida), pagespeed(pedida.href)]);
  if (d.status >= 400) throw new Error(`La web responde con un error (${d.status}). Revisa la dirección.`);
  const h = d.html;
  const cab = (n: string) => d.cabeceras.get(n) || "";
  const anio = new Date().getFullYear();

  // --- Seguridad ---
  const seg: Comprobacion[] = [];
  const https = d.url.protocol === "https:";
  seg.push(https
    ? { id: "https", titulo: "Conexión segura (HTTPS)", estado: "bien", detalle: "La web carga con candado." }
    : { id: "https", titulo: "Conexión segura (HTTPS)", estado: "mal", detalle: "La web carga sin candado. Chrome la marca como «No segura» y los formularios viajan sin cifrar." });
  if (https) {
    const hsts = /max-age=\d+/i.test(cab("strict-transport-security"));
    seg.push({ id: "hsts", titulo: "Obliga siempre a usar HTTPS", estado: hsts ? "bien" : "mejorable", detalle: hsts ? "Tiene la cabecera HSTS." : "Falta la cabecera HSTS: un visitante podría entrar por la versión sin cifrar." });
  }
  const faltan = [
    ["x-content-type-options", "X-Content-Type-Options"],
    ["referrer-policy", "Referrer-Policy"],
  ].filter(([n]) => !cab(n)).map(([, e]) => e);
  const marco = cab("x-frame-options") || /frame-ancestors/i.test(cab("content-security-policy"));
  if (!marco) faltan.push("protección contra incrustar la web (X-Frame-Options)");
  seg.push({ id: "cabeceras", titulo: "Cabeceras de protección", estado: faltan.length === 0 ? "bien" : faltan.length <= 1 ? "mejorable" : "mal",
    detalle: faltan.length ? `Faltan: ${faltan.join(", ")}.` : "Tiene las cabeceras básicas de protección." });
  if (https) {
    const mixto = [...h.matchAll(/<(?:script|img|iframe|link)\b[^>]+(?:src|href)=["']http:\/\/[^"']+/gi)].length;
    seg.push({ id: "mixto", titulo: "Contenido sin cifrar dentro de la web", estado: mixto ? "mejorable" : "bien", detalle: mixto ? `Carga ${mixto} recurso(s) por http://. El navegador puede bloquearlos o quitar el candado.` : "Todos los recursos cargan cifrados." });
  }
  const formHttp = /<form\b[^>]+action=["']http:\/\//i.test(h);
  if (formHttp) seg.push({ id: "form", titulo: "Formularios", estado: "mal", detalle: "Hay un formulario que envía los datos sin cifrar (http://)." });
  const gen = h.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)["']/i)?.[1] || "";
  const wpVer = gen.match(/WordPress\s+([\d.]+)/i)?.[1];
  const jq = h.match(/jquery(?:\.min)?\.js\?ver=(1\.\d+|2\.\d+)/i)?.[1] || h.match(/jquery[-.](1\.\d+\.\d+|2\.\d+\.\d+)(?:\.min)?\.js/i)?.[1];
  if (wpVer || jq || gen) {
    const partes = [gen && `la web anuncia «${gen}»`, jq && `usa jQuery ${jq}, una versión muy antigua`].filter(Boolean);
    seg.push({ id: "version", titulo: "Versiones a la vista", estado: jq ? "mal" : "mejorable",
      detalle: `${partes.join(" y ")}. Enseñar la versión facilita que bots busquen fallos conocidos. Hay que confirmar con acceso que todo esté actualizado.`.replace(/^./, (c) => c.toUpperCase()) });
  }
  // Enlaces ocultos de spam (patrón típico de webs con contenido inyectado)
  const ocultos = [...h.matchAll(/<(div|span|p)\b[^>]*style=["'][^"']*(?:display\s*:\s*none|left\s*:\s*-\d{3,}px|right\s*:\s*-\d{3,}px|text-indent\s*:\s*-\d{3,}|font-size\s*:\s*0|height\s*:\s*[01]px)[^"']*["'][^>]*>([\s\S]{0,600}?)<\/\1>/gi)]
    .map((m) => m[2]).filter((b) => /<a\s[^>]*href=["']https?:\/\//i.test(b) && SPAM.test(b));
  const spamVisible = [...h.matchAll(/<a\s[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]{0,120}?)<\/a>/gi)]
    .filter((m) => { try { return new URL(m[1]).hostname.replace(/^www\./, "") !== d.url.hostname.replace(/^www\./, "") && SPAM.test(m[1] + " " + m[2]); } catch { return false; } }).length;
  seg.push(ocultos.length || spamVisible
    ? { id: "spam", titulo: "Enlaces sospechosos (casinos, apuestas…)", estado: "mal", detalle: `Hemos visto ${ocultos.length ? `${ocultos.length} enlace(s) oculto(s)` : `${spamVisible} enlace(s)`} hacia webs de apuestas o similares. Es un indicio típico de contenido inyectado en webs con fallos; conviene revisarlo cuanto antes.` }
    : { id: "spam", titulo: "Enlaces sospechosos (casinos, apuestas…)", estado: "bien", detalle: "No vemos enlaces ocultos de spam en la portada." });

  // --- Privacidad y cookies ---
  const priv: Comprobacion[] = [];
  const rastreadores = RASTREADORES.filter(([re]) => re.test(h)).map(([, n]) => n);
  const gestor = GESTORES_COOKIES.test(h);
  const cookiesNoTec = d.cookies.map((c) => c.split("=")[0].trim()).filter((n) => n && !COOKIES_TECNICAS.test(n));
  if (cookiesNoTec.length) priv.push({ id: "cookies-antes", titulo: "Cookies antes de aceptar", estado: "mal", detalle: `El servidor instala ${cookiesNoTec.length} cookie(s) en la primera visita sin pedir permiso (${cookiesNoTec.slice(0, 4).join(", ")}). La AEPD multa esto.` });
  if (rastreadores.length && !gestor) priv.push({ id: "banner", titulo: "Aviso de cookies", estado: "mal", detalle: `La web usa ${rastreadores.join(", ")} y no vemos ningún gestor de consentimiento. Lo más probable es que mida a los visitantes sin permiso.` });
  else if (rastreadores.length) priv.push({ id: "banner", titulo: "Aviso de cookies", estado: "mejorable", detalle: `Usa ${rastreadores.join(", ")} y tiene gestor de cookies. Falta comprobar con el navegador que no se cargan antes de aceptar y que «Rechazar» está al mismo nivel que «Aceptar».` });
  else priv.push({ id: "banner", titulo: "Aviso de cookies", estado: "bien", detalle: gestor ? "Tiene gestor de cookies y no vemos rastreadores en la portada." : "No vemos rastreadores en la portada." });
  const legal = /aviso[- ]legal|avís legal|legal notice/i.test(h);
  const privacidad = /pol[ií]tica[- ]de[- ]privacidad|privacidad|privacy|privacitat/i.test(h);
  const pcookies = /pol[ií]tica[- ]de[- ]cookies|cookies policy|política de galetes/i.test(h);
  const faltanTextos = [!legal && "aviso legal", !privacidad && "política de privacidad", !pcookies && rastreadores.length && "política de cookies"].filter(Boolean) as string[];
  priv.push({ id: "legal", titulo: "Textos legales (LSSI y RGPD)", estado: faltanTextos.length === 0 ? "bien" : faltanTextos.length === 1 ? "mejorable" : "mal",
    detalle: faltanTextos.length ? `No encontramos enlace a: ${faltanTextos.join(", ")}.` : "Enlaza aviso legal y privacidad." });
  const formularios = (h.match(/<form\b/gi) || []).length;
  if (formularios) {
    const consentimiento = /acepto|consiento|he le[ií]do|privacidad/i.test(h.match(/<form\b[\s\S]*?<\/form>/i)?.[0] || "");
    priv.push({ id: "form-rgpd", titulo: "Formularios y privacidad", estado: consentimiento ? "bien" : "mejorable", detalle: consentimiento ? "El formulario informa de la privacidad." : "El formulario no enlaza la política de privacidad ni pide aceptarla." });
  }

  // --- Velocidad y móvil ---
  const vel: Comprobacion[] = [];
  if (psi) vel.push({ id: "psi", titulo: "Velocidad en móvil (Google)", estado: psi.rendimiento >= 80 ? "bien" : psi.rendimiento >= 50 ? "mejorable" : "mal",
    detalle: `Nota de rendimiento de Google: ${psi.rendimiento}/100${psi.lcp ? ` · el contenido principal aparece en ${psi.lcp}` : ""}.` });
  vel.push({ id: "respuesta", titulo: "Tiempo de respuesta del servidor", estado: d.ms < 800 ? "bien" : d.ms < 2000 ? "mejorable" : "mal", detalle: `Tarda ${(d.ms / 1000).toFixed(1).replace(".", ",")} s en entregar la página${d.saltos.length ? ` (con ${d.saltos.length} redirección${d.saltos.length > 1 ? "es" : ""})` : ""}.` });
  const kb = Math.round(Buffer.byteLength(h) / 1024);
  const scripts = (h.match(/<script\b/gi) || []).length;
  vel.push({ id: "peso", titulo: "Peso y scripts", estado: kb < 150 && scripts < 25 ? "bien" : kb < 400 && scripts < 45 ? "mejorable" : "mal", detalle: `El HTML pesa ${kb} KB y carga ${scripts} scripts.` });
  const viewport = /<meta[^>]+name=["']viewport["']/i.test(h);
  vel.push({ id: "movil", titulo: "Preparada para móvil", estado: viewport ? "bien" : "mal", detalle: viewport ? "Está configurada para pantallas de móvil." : "No está configurada para móvil: se verá diminuta y Google la penaliza." });
  const copy = [...h.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(20\d{2})/gi)].map((m) => Number(m[1])).filter((y) => y <= anio);
  if (copy.length) {
    const ultimo = Math.max(...copy);
    if (ultimo <= anio - 2) vel.push({ id: "abandono", titulo: "Señales de web abandonada", estado: "mejorable", detalle: `El pie de página dice © ${ultimo}. Da sensación de negocio parado.` });
  }

  const bloques: Bloque[] = [
    { id: "seguridad", nombre: "Seguridad", nota: nota(seg), comprobaciones: seg },
    { id: "privacidad", nombre: "Cookies y privacidad", nota: nota(priv), comprobaciones: priv },
    { id: "velocidad", nombre: "Velocidad y móvil", nota: nota(vel), comprobaciones: vel },
  ];
  const total = Math.round(bloques[0].nota * 0.4 + bloques[1].nota * 0.3 + bloques[2].nota * 0.3);
  return { url: d.url.href, dominio: d.url.hostname.replace(/^www\./, ""), nota: total, bloques, fecha: new Date().toISOString() };
}
