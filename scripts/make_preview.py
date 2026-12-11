# Turns the static export (out/) into a self-contained multi-file preview with relative links,
# no Next.js JS, inline WhatsApp form script. Usage: python3 scripts/make_preview.py out preview
import os, re, shutil, sys
src, dst = sys.argv[1], sys.argv[2]
shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst + "/fonts")
css_files = [f for f in os.listdir(src + "/_next/static/css")]
css = "".join(open(f"{src}/_next/static/css/{f}").read() for f in css_files)
css = re.sub(r"url\(/_next/static/media/([^)]+)\)", r"url(fonts/\1)", css)
css += "\n.pvbar{background:#283777;color:#fff;font:500 13.5px/1.4 system-ui,sans-serif;padding:6px max(5vw,18px);text-align:center}\n"
open(dst + "/site.css", "w").write(css)
if os.path.isdir(src + "/images"):
    shutil.copytree(src + "/images", dst + "/images")
for f in os.listdir(src + "/_next/static/media"):
    shutil.copy(f"{src}/_next/static/media/{f}", f"{dst}/fonts/{f}")

WA = """<script>{const f=document.querySelector('form.form');if(f){f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f);const n=(d.get('name')||'').trim();let o=f.querySelector('.pvout');if(!o){o=document.createElement('p');o.className='pvout';f.appendChild(o)}if(!n){o.textContent='Please add a name so we know who to reply to.';return}const t=['Hello, I would like to request an appointment at Healing Hands Clinic.','Name: '+n,'For: '+d.get('for'),'Location: '+d.get('location'),'Preferred days or time: '+((d.get('when')||'').trim()||'Any'),'Language: '+d.get('language')].join('\\n');o.textContent='';const a=document.createElement('a');a.href='https://wa.me/919067980717?text='+encodeURIComponent(t);a.className='btn btn-navy';a.textContent='Open WhatsApp with this message';o.appendChild(a)})}}</script>"""

for root, dirs, files in os.walk(src):
    if "/_next" in root: continue
    for fn in files:
        if not fn.endswith(".html"): continue
        rel = os.path.relpath(os.path.join(root, fn), src)
        depth = rel.count("/")
        pre = "../" * depth
        h = open(os.path.join(root, fn)).read()
        h = re.sub(r"<script\b[^>]*>.*?</script>", "", h, flags=re.S)
        h = re.sub(r"<link[^>]*(?:as=\"(?:script|font|style)\"|rel=\"(?:icon|preload|modulepreload)\")[^>]*/?>", "", h)
        h = re.sub(r"<link rel=\"stylesheet\"[^>]*/?>", "", h)
        h = h.replace("</head>", f'<link rel="stylesheet" href="{pre}site.css"/></head>', 1)
        def fix(m):
            attr, p = m.group(1), m.group(2)
            if p.startswith("//"): return m.group(0)
            path, _, frag = p.partition("#")
            if path == "/": out = pre + "index.html"
            elif path.endswith("/"): out = pre + path[1:] + "index.html"
            else: out = pre + path[1:]
            return f'{attr}="{out}{"#" + frag if frag else ""}"'
        h = re.sub(r'(href|src)="(/[^"]*)"', fix, h)
        h = h.replace("<body>", '<body><div class="pvbar">Preview of the Phase 1 site. Placeholders (logo, registration number) still to come.</div>', 1)
        if rel == "index.html":
            h = h.replace("</title>", '</title><meta name="claude:search" content="Preview of a calm, mobile-first website for a psychiatry clinic, in navy and lime green. Visitors browse services, condition guides, visit information, FAQs and helplines, and can prepare a WhatsApp appointment message. A clinic or healthcare practice website."/>', 1)
        if rel.startswith("contact/"):
            h = h.replace("</body>", WA + "</body>", 1)
        out = os.path.join(dst, rel)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w").write(h)
print("ok", sum(len(f) for _,_,f in os.walk(dst)))
