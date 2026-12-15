"""Genera las páginas /calculadoras/precio-api/<modelo> desde data/calculadoras/models.json.

Uso (desde la raíz del repo):  python3 scripts/calculadoras/generar_precio_api.py
Cambia un precio en models.json, vuelve a ejecutarlo y todas las páginas se actualizan.
"""
import json, os, html, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

D = json.load(open(os.path.join(RAIZ, "data/calculadoras/models.json"), encoding="utf-8"))
M = D["modelos"]
FX = 0.92  # dólar a euro aproximado (dic. 2026)
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
y, m, d = D["revisado"].split("-")
REVISADO = f"{int(d)} de {MESES[int(m) - 1]} de {y}"
MES_ANO = f"{MESES[int(m) - 1]} {y}"
OUT = os.path.join(RAIZ, "public/calculadoras/precio-api")

CASOS = [  # nombre, peticiones/mes, tokens entrada, tokens salida, % caché
    ("Chatbot web", 3000, 2500, 250, 60),
    ("Agente de WhatsApp", 5000, 3000, 200, 70),
    ("Resumir documentos", 300, 20000, 800, 0),
    ("Artículos de blog", 60, 1500, 2500, 0),
    ("Agente con mucho contexto", 1000, 60000, 2000, 80),
]
GAMA = {"tope": "tope de gama", "alta": "gama alta", "media": "gama media", "economica": "gama económica"}
e = lambda t: html.escape(str(t), quote=True)


def num(v, dec=2):
    s = f"{v:,.{dec}f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if "," in s and not s.split(",")[1].strip("0"):
        s = s.split(",")[0]
    return s


def usd(v):
    if v == 0:
        return "0 $"
    if v < 0.01:
        return f"{num(v, 4)} $"
    return f"{num(v, 2)} $"


def eur(v):
    v = v * FX
    return f"{num(v, 2 if v < 100 else 0)} €"


def coste(mo, n, tin, tout, cache):
    t = mo
    if mo.get("largo") and tin > mo["largo"]["umbral"]:
        t = mo["largo"]
    pc = t["cache"] if t.get("cache") is not None else t["entrada"]
    c = cache / 100
    per = (tin * (1 - c) * t["entrada"] + tin * c * pc + tout * t["salida"]) / 1e6
    return per, per * n


def chat(mo):
    return coste(mo, *CASOS[0][1:])[1]


orden = sorted(M, key=chat)
N = len(M)


def ruta(mo):
    return f"/calculadoras/precio-api/{mo['id']}"


def page_modelo(mo):
    nombre, prov = mo["nombre"], mo["proveedor"]
    rank = orden.index(mo) + 1
    mas_barato = orden[0]
    mismo = [x for x in M if x["proveedor"] == prov and x is not mo]
    cerca = sorted([x for x in M if x is not mo], key=lambda x: abs(chat(x) - chat(mo)))[:3]
    cerca = sorted(cerca, key=chat)
    ratio = mo["salida"] / mo["entrada"]

    # textos que salen de los datos
    intro = (f"{e(nombre)} es un modelo de {e(prov)} de {GAMA[mo['gama']]} por precio. En su API cuesta "
             f"<b>{usd(mo['entrada'])} por millón de tokens de entrada</b> y <b>{usd(mo['salida'])} por millón de salida</b>"
             + (f", y la entrada que sale de la caché baja a {usd(mo['cache'])}." if mo.get("cache") is not None else ".")
             + f" Cada token de salida cuesta {num(ratio, 1)} veces lo que uno de entrada.")
    pos = (f"Para un chatbot web típico ({num(CASOS[0][1], 0)} mensajes al mes) es el <b>{rank}.º más barato</b> de los {N} modelos que comparamos"
           + ("." if rank == 1 else f"; el más barato es {e(mas_barato['nombre'])}, con {usd(chat(mas_barato))} al mes frente a {usd(chat(mo))}."))
    extras = []
    if mo["batch"]:
        extras.append("Admite procesamiento en lote con un 50 % de descuento, para tareas que pueden esperar unas horas.")
    else:
        extras.append(f"{e(prov)} no ofrece en este modelo el descuento del 50 % por lote que tienen Anthropic, OpenAI y Google.")
    if mo.get("largo"):
        L = mo["largo"]
        extras.append(f"Si una petición supera los {num(L['umbral'], 0)} tokens de entrada, toda la petición pasa a {usd(L['entrada'])} de entrada y {usd(L['salida'])} de salida por millón.")
    if mo.get("aviso"):
        extras.append(e(mo["aviso"]) + ".")
    if mo.get("cache") is None:
        extras.append("No hemos encontrado un precio de caché publicado: la calculadora cobra toda la entrada a precio normal.")

    filas = "".join(
        f"<tr><td>{e(c[0])}<small class='sub'>{num(c[1], 0)} peticiones/mes</small></td><td class='n'>{usd(coste(mo, *c[1:])[0])}</td><td class='n'><b>{usd(coste(mo, *c[1:])[1])}</b><small class='sub'>≈ {eur(coste(mo, *c[1:])[1])}</small></td></tr>"
        for c in CASOS)
    comp = "".join(
        f"<a class='cmp' href='{ruta(x)}'><span><b>{e(x['nombre'])}</b><em>{e(x['proveedor'])}</em></span><span class='p'>{usd(chat(x))}/mes</span></a>"
        for x in cerca)
    otros = " · ".join(f"<a href='{ruta(x)}'>{e(x['nombre'])}</a>" for x in mismo)

    faq = [
        (f"¿Cuánto cuesta 1 millón de tokens de {nombre}?",
         f"{usd(mo['entrada'])} si son de entrada y {usd(mo['salida'])} si son de salida, a precio estándar"
         + (". Con el descuento por lote, la mitad." if mo["batch"] else ".")),
        (f"¿Cuánto cuesta un chatbot con {nombre}?",
         f"Con {num(CASOS[0][1], 0)} mensajes al mes de unos {num(CASOS[0][2], 0)} tokens de entrada y {num(CASOS[0][3], 0)} de salida, y un {CASOS[0][4]} % de la entrada en caché, sale por unos {usd(chat(mo))} al mes ({eur(chat(mo))}). Cambia los números en la calculadora de arriba para tu caso."),
        (f"¿{nombre} se paga en euros?",
         "No: las API cobran en dólares y tu banco hace el cambio. Los euros de esta página son aproximados."),
        ("¿Es lo mismo la API que la suscripción?",
         "No. La suscripción es para usar la IA en su app; la API se paga por uso cuando metes la IA en tu web, app o agente. Si dudas qué plan te conviene, mira la <a href='/calculadoras/que-plan-ia'>calculadora de planes</a>."),
    ]
    faq_html = "".join(f"<details><summary>{e(q)}</summary><p>{a}</p></details>" for q, a in faq)

    body = f'''<style>
.kpi{{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));margin:22px 0 6px}}
@media(min-width:760px){{.kpi{{grid-template-columns:repeat(4,minmax(0,1fr))}}}}
.kpi div{{background:var(--mist);border-radius:14px;padding:14px 16px}}
.kpi small{{display:block;font-size:13px;color:var(--mute)}}
.kpi b{{font:700 clamp(24px,4.5vw,34px)/1.1 "Space Grotesk",sans-serif}}
.mini{{display:grid;gap:18px;grid-template-columns:minmax(0,1fr);align-items:start;margin:14px 0}}
@media(min-width:860px){{.mini{{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}}}
table{{width:100%;border-collapse:collapse;font-size:15px}}
th,td{{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line)}}
th{{font-weight:600;font-size:13px;color:var(--mute)}}
.sub{{display:block;font-size:13px;color:var(--mute);font-weight:400}}
.n{{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}}
.cmp{{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none}}
.cmp em{{font-style:normal;color:var(--mute);font-size:13px;margin-left:6px}}
.cmp .p{{font-weight:600}}
.cmp:hover b{{text-decoration:underline}}
section.blk{{padding:18px 0}}
section.blk h2{{font-size:clamp(22px,3.6vw,30px);margin-bottom:10px}}
</style>
<header class="hero"><div class="w">
<h1>Precio de la API de {e(nombre)} ({MES_ANO})</h1>
<p>Cuánto cuesta usar {e(nombre)} de {e(prov)} por millón de tokens, y cuánto te saldría al mes en un chatbot, un agente o un blog.</p>
<small>Precio oficial en dólares · revisado el {REVISADO}</small>
</div></header>
<main class="w">
<div class="kpi">
<div><small>Entrada, por millón</small><b>{usd(mo['entrada'])}</b></div>
<div><small>Salida, por millón</small><b>{usd(mo['salida'])}</b></div>
<div><small>Entrada en caché</small><b>{usd(mo['cache']) if mo.get('cache') is not None else '—'}</b></div>
<div><small>Por lote</small><b>{'−50 %' if mo['batch'] else 'No'}</b></div>
</div>

<section class="blk"><h2>Calcula tu coste con {e(nombre)}</h2>
<div class="mini">
<form class="ctrl" id="f" autocomplete="off">
<label for="n">Mensajes o peticiones al mes</label><input id="n" type="number" min="0" step="100" inputmode="numeric" value="3000">
<div class="row2"><div><label for="tin">Tokens de entrada <span>por petición</span></label><input id="tin" type="number" min="0" step="100" inputmode="numeric" value="2500"></div>
<div><label for="tout">Tokens de salida <span>por petición</span></label><input id="tout" type="number" min="0" step="50" inputmode="numeric" value="250"></div></div>
<label for="ca">Entrada desde caché <span>%</span></label><input id="ca" type="number" min="0" max="100" step="5" inputmode="numeric" value="60">
{'<label class="chk" style="display:flex;gap:10px;align-items:center;margin-top:14px;font-weight:400"><input type="checkbox" id="lote" style="width:22px;min-height:22px"> Procesar en lote (−50 %)</label>' if mo['batch'] else ''}
</form>
<div>
<div class="card alt"><p>Te costaría al mes</p><b id="oM"></b><p id="oS"></p></div>
<!-- AdSense: bloque manual aquí (bajo el resultado). Sin anuncios automáticos. -->
<p class="hint">¿Quieres compararlo con todos los modelos a la vez? Usa la <a href="/calculadoras/coste-api">calculadora de coste de API</a>.</p>
</div></div></section>

<section class="blk prose" style="padding-top:0">
<h2>Lo que tienes que saber del precio de {e(nombre)}</h2>
<p>{intro}</p>
<p>{pos}</p>
<p>{" ".join(extras)}</p>
</section>

<section class="blk"><h2>Cuánto cuesta {e(nombre)} según para qué lo uses</h2>
<div class="scroll"><table><thead><tr><th>Uso</th><th class="n">Por petición</th><th class="n">Al mes</th></tr></thead><tbody>{filas}</tbody></table></div>
<p class="hint">Ejemplos orientativos: tokens por petición y caché como en la <a href="/calculadoras/coste-api">calculadora general</a>.</p>
</section>

<section class="blk"><h2>Modelos de precio parecido</h2>
<p class="hint" style="margin-bottom:6px">Coste al mes del mismo chatbot web de ejemplo.</p>
{comp}
{f"<p style='margin-top:14px'>Otros modelos de {e(prov)}: {otros}</p>" if otros else ""}
<p><a href="/calculadoras/precio-api">Ver los precios de todos los modelos</a> · <a href="/calculadoras/cuanto-cobrar">Cuánto cobrar a tu cliente por un agente con {e(nombre)}</a></p>
</section>

<section class="prose" style="padding-top:0"><h2>Preguntas frecuentes</h2>{faq_html}</section>
</main>
'''
    P = {k: mo.get(k) for k in ("entrada", "salida", "cache")}
    P["largo"] = mo.get("largo")
    P["batch"] = mo["batch"]
    script = f'''const P={json.dumps(P)},FX={FX};
const $=id=>document.getElementById(id);
const f=(v,c)=>{{try{{return new Intl.NumberFormat("es-ES",{{style:"currency",currency:c,maximumSignificantDigits:v<1?3:undefined,maximumFractionDigits:v<1?undefined:2}}).format(v)}}catch(e){{return v.toFixed(2)+" "+c}}}};
function draw(){{const n=+$("n").value||0,tin=+$("tin").value||0,tout=+$("tout").value||0,c=Math.min(100,+$("ca").value||0)/100;
let t=P;if(P.largo&&tin>P.largo.umbral)t=P.largo;const pc=t.cache==null?t.entrada:t.cache;
let per=(tin*(1-c)*t.entrada+tin*c*pc+tout*t.salida)/1e6;if($("lote")&&$("lote").checked)per*=.5;
$("oM").textContent=f(per*n,"USD");$("oS").textContent=`unos ${{f(per*n*FX,"EUR")}} · ${{f(per,"USD")}} por petición`}}
$("f").addEventListener("input",draw);$("f").addEventListener("submit",e=>e.preventDefault());draw();'''
    desc = (f"Precio de la API de {nombre} ({prov}) en {MES_ANO}: {usd(mo['entrada'])} por millón de tokens de entrada y "
            f"{usd(mo['salida'])} de salida. Calcula cuánto te cuesta al mes un chatbot o agente con {nombre}.")
    return page(ruta(mo), f"Precio de la API de {nombre} ({MES_ANO}): coste por token y calculadora", e(desc), body, script,
                "/calculadoras/coste-api", "Comparar con todos los modelos →",
                f"Precio tomado de <a href='{e(mo['fuente'])}' rel='nofollow noopener'>{e(mo['fuente'].split('/')[2])}</a> el {REVISADO}. "
                "Los precios cambian a menudo: comprueba la página oficial del proveedor antes de presupuestar. El cambio a euros es aproximado.")


def page_indice():
    filas = "".join(
        f"<tr><td><a href='{ruta(x)}'>{e(x['nombre'])}</a></td><td>{e(x['proveedor'])}</td><td class='n'>{usd(x['entrada'])}</td><td class='n'>{usd(x['salida'])}</td><td class='n'>{usd(chat(x))}</td></tr>"
        for x in orden)
    body = f'''<style>
table{{width:100%;border-collapse:collapse;font-size:15px;margin:22px 0}}
th,td{{text-align:left;padding:10px;border-bottom:1px solid var(--line)}}
th{{font-weight:600;font-size:13px;color:var(--mute)}}
td a{{color:var(--ink);font-weight:600}}
.n{{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}}
</style>
<header class="hero"><div class="w">
<h1>Precios de las API de IA ({MES_ANO})</h1>
<p>Lo que cuesta por millón de tokens cada modelo de Claude, GPT, Gemini, DeepSeek, Grok y Mistral, ordenados del más barato al más caro para un chatbot web.</p>
<small>Precios oficiales en dólares · revisados el {REVISADO}</small>
</div></header>
<main class="w">
<div class="scroll"><table><thead><tr><th>Modelo</th><th>Proveedor</th><th class="n">Entrada / millón</th><th class="n">Salida / millón</th><th class="n">Chatbot web al mes</th></tr></thead><tbody>{filas}</tbody></table></div>
<p class="hint">Chatbot web de ejemplo: {num(CASOS[0][1], 0)} mensajes al mes, {num(CASOS[0][2], 0)} tokens de entrada y {num(CASOS[0][3], 0)} de salida por mensaje, {CASOS[0][4]} % de la entrada en caché. Pulsa un modelo para ver su página con calculadora.</p>
<!-- AdSense: bloque manual aquí. Sin anuncios automáticos. -->
</main>
'''
    return page("/calculadoras/precio-api", f"Precios de las API de IA ({MES_ANO}): Claude, GPT, Gemini, DeepSeek, Grok y Mistral",
                e(f"Tabla de precios de las API de IA en {MES_ANO}: coste por millón de tokens de Claude, GPT, Gemini, DeepSeek, Grok y Mistral, y cuánto cuesta un chatbot con cada uno."),
                body, "", "/calculadoras/coste-api", "Calcular mi coste →",
                f"Precios en dólares de las páginas de precios de cada proveedor y de guías que las citan, revisados el {REVISADO}.")


os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(page_indice())
for mo in M:
    os.makedirs(os.path.join(OUT, mo["id"]), exist_ok=True)
    open(os.path.join(OUT, mo["id"], "index.html"), "w", encoding="utf-8").write(page_modelo(mo))
# lista de rutas para el sitemap
open(os.path.join(RAIZ, "lib/calculadoras-modelos.ts"), "w", encoding="utf-8").write(
    "// Generado por scripts/calculadoras/generar_precio_api.py. No editar a mano.\n"
    "export const modelosPrecioApi = " + json.dumps([mo["id"] for mo in M], indent=2) + " as const;\n")
print(f"{len(M)} páginas de modelo + índice")


# --- Precios dentro de las calculadoras interactivas: se reescriben desde models.json ---
import re


def js_largo(mo):
    L = mo.get("largo")
    return json.dumps({"u": L["umbral"], "e": L["entrada"], "s": L["salida"], "c": L.get("cache")}) if L else "null"


def js(v):
    return "null" if v is None else json.dumps(v)


def actualizar(ruta_rel, patron, nuevo):
    p = os.path.join(RAIZ, ruta_rel)
    s = open(p, encoding="utf-8").read()
    s2, n = re.subn(patron, lambda _m: nuevo, s, count=1, flags=re.S)
    if n != 1:
        raise SystemExit(f"No encuentro la lista de modelos en {ruta_rel}")
    s2 = re.sub(r"revisad(o|os) el \d+ de [a-z]+ de \d{4}", lambda m_: f"revisad{m_.group(1)} el {REVISADO}", s2)
    open(p, "w", encoding="utf-8").write(s2)


filas = ",\n".join(
    f'[{json.dumps(mo["nombre"])},{json.dumps(mo["proveedor"])},{js(mo["entrada"])},{js(mo["salida"])},{js(mo.get("cache"))},{1 if mo["batch"] else 0},{js_largo(mo)},{js(mo.get("aviso"))}]'
    for mo in M)
actualizar("public/calculadoras/coste-api/index.html", r"const M=\[.*?\]\.map\(\(\[n,p,e,s,c,b,l,a\]\)",
           "const M=[\n" + filas + "\n].map(([n,p,e,s,c,b,l,a])")
mods = ",".join(f'[{json.dumps(mo["nombre"])},{js(mo["entrada"])},{js(mo["salida"])},{js_largo(mo)}]' for mo in orden)
actualizar("public/calculadoras/cuanto-cobrar/index.html", r"const MOD=\[.*?\];", "const MOD=[" + mods + "];")
print("Precios actualizados en coste-api y cuanto-cobrar")
