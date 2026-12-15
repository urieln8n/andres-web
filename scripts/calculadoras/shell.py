HEAD='''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://andresrendon.com{path}">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#07130d);--ink:light-dark(#0b0b10,#eef6f1);--mute:light-dark(#555a63,#9db3a7);--g:#00a862;--g2:light-dark(#008a50,#2fd58b);--mist:light-dark(#eafaf2,#0d2117);--line:light-dark(#dfe6e2,#1d3a2b);--card:light-dark(#fff,#0b1c13)}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}}
h1,h2,h3{{font-family:"Space Grotesk",system-ui,sans-serif;line-height:1.08;margin:0}}
.w{{max-width:1240px;margin:0 auto;padding:0 18px}}
.scroll{{overflow-x:auto}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<style>
.topnav{{background:#0b0b10;color:#fff}}
.topnav .w{{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;flex-wrap:wrap}}
.topnav a{{color:#fff;text-decoration:none;font-size:14px}}
.topnav .brand{{font:700 16px "Space Grotesk",sans-serif}}
.topnav nav{{display:flex;gap:16px;flex-wrap:wrap}}
.topnav nav a{{opacity:.8;padding:8px 0}}
.hero{{background:var(--g);color:#04140b;padding:34px 0 30px}}
.hero h1{{font-size:clamp(30px,6vw,50px);max-width:20ch}}
.hero p{{max-width:62ch;margin:12px 0 0;font-size:17px}}
.hero small{{display:block;margin-top:10px;font-size:13px;opacity:.85}}
.tool{{display:grid;gap:22px;padding:26px 0 10px;grid-template-columns:minmax(0,1fr)}}
@media(min-width:900px){{.tool{{grid-template-columns:minmax(0,400px) minmax(0,1fr)}}}}
.ctrl{{background:var(--mist);border-radius:14px;padding:18px}}
.ctrl h2,.res h2{{font-size:20px;margin-bottom:12px}}
.ctrl h3{{font-size:16px;margin:20px 0 2px}}
.chips{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}}
.chips button{{font:500 14px Inter,sans-serif;min-height:40px;padding:8px 13px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}}
.chips button[aria-pressed=true]{{background:var(--ink);color:var(--bg);border-color:var(--ink)}}
label{{display:block;font-size:14px;font-weight:500;margin:12px 0 5px}}
label span{{font-weight:400;color:var(--mute)}}
input,select{{width:100%;font:16px Inter,sans-serif;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)}}
input[type=checkbox]{{width:22px;min-height:22px;accent-color:var(--g)}}
:focus-visible{{outline:3px solid var(--g2);outline-offset:2px}}
.row2{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}}
.hint{{font-size:13px;color:var(--mute);margin:6px 0 0}}
.big{{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}}
@media(min-width:600px){{.big{{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}}}
.card{{background:var(--ink);color:var(--bg);border-radius:14px;padding:18px 20px}}
.card.alt{{background:var(--g);color:#04140b}}
.card p{{margin:0;font-size:14px;opacity:.85}}
.card b{{display:block;font:700 clamp(30px,6vw,44px)/1.05 "Space Grotesk",sans-serif;margin:4px 0}}
.split{{margin-top:18px}}
.split h2{{font-size:20px;margin-bottom:10px}}
.line{{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}}
.line span:last-child{{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}}
.line.tot{{border-bottom:2px solid var(--ink);font-weight:600}}
.bar{{height:10px;border-radius:5px;background:var(--mist);margin-top:6px;overflow:hidden}}
.bar i{{display:block;height:100%;background:var(--g)}}
.warn{{color:light-dark(#9a5b00,#f0b45a);font-size:14px}}
.prose{{max-width:760px;padding:30px 0 6px}}
.prose h2{{font-size:clamp(24px,4vw,32px);margin:28px 0 10px}}
.prose p{{max-width:68ch}}
.formula{{background:var(--mist);border-radius:12px;padding:14px 16px;font-size:15px}}
details{{border-bottom:1px solid var(--line);padding:12px 0}}
summary{{font-weight:600;cursor:pointer;min-height:32px}}
details p{{margin:8px 0 0}}
</style>
<div class="topnav"><div class="w"><a class="brand" href="/">Andrés AI Studio</a><nav><a href="/calculadoras">Calculadoras</a><a href="/calculadoras/coste-api">Coste de API</a><a href="/calculadoras/cuanto-cobrar">Cuánto cobrar</a><a href="/jefefinal">Jefe Final</a></nav></div></div>
'''
TAIL='''<style>
.jf{{background:#14141B;color:#fff;padding:34px 0;margin-top:30px}}
.jf h2{{font:700 clamp(24px,4vw,34px)/1.1 "Space Grotesk",sans-serif;max-width:24ch}}
.jf p{{color:#C7C7CC;max-width:60ch}}
.jf a.b{{display:inline-flex;align-items:center;min-height:46px;padding:10px 20px;border-radius:999px;background:#C6F432;color:#16161D;font-weight:600;text-decoration:none;margin:6px 10px 0 0}}
.jf a.l{{color:#C6F432}}
footer{{background:var(--mist);padding:24px 0;font-size:14px;color:var(--mute)}}
footer a{{color:var(--g2)}}
</style>
<section class="jf"><div class="w">
<h2>¿Montando tu app o tu agencia de IA y se te atasca?</h2>
<p>Jefe Final detecta cuándo estás a punto de abandonar un proyecto hecho con Claude, ChatGPT o Gemini y te da la ayuda justa para terminarlo.</p>
<a class="b" href="/jefefinal">Analizar mi proyecto en Jefe Final</a> <a class="l" href="{other}">{other_txt}</a>
</div></section>
<footer><div class="w"><p>{foot}</p><p><a href="/aviso-legal">Aviso legal</a> · <a href="/politica-privacidad">Privacidad</a> · <a href="/politica-cookies">Cookies</a> · Hecho por <a href="/">Andrés AI Studio</a></p></div></footer>
'''
def page(path,title,desc,body,script,other,other_txt,foot):
    return HEAD.format(path=path,title=title,desc=desc)+body+TAIL.format(other=other,other_txt=other_txt,foot=foot)+"<script>\n{\n"+script+"\n}\n</script>\n</body>\n</html>\n"
