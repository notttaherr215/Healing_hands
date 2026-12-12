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

# The preview has no Next.js JS, so these small scripts stand in for the booking form and the hero's
# pause button. The form mirrors WhatsAppForm.tsx; the number and email are read from the built page.
WA = """<script>{const f=document.querySelector('form.booking');if(f){f.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(f);const n=(d.get('name')||'').trim();let o=f.querySelector('.pvout');if(!o){o=document.createElement('p');o.className='pvout';f.appendChild(o)}if(!n){o.textContent='Please add a name so we know who to reply to.';f.elements.name.focus();return}const days=d.getAll('day'),svc=d.get('service'),ph=(d.get('phone')||'').trim();const t=['Hello, I would like to request an appointment at Healing Hands.','Name: '+n,ph&&'Phone: '+ph,'For: '+d.get('for'),'Visit: '+d.get('visit'),svc&&svc!=='Not sure'?'Service: '+svc:'Service: Not sure yet','Where: '+d.get('place'),'Preferred days: '+(days.length?days.join(', '):'Any'),'Preferred time: '+d.get('time'),'Language: '+d.get('language')].filter(Boolean).join('\\n');const em=e.submitter&&e.submitter.value==='email';o.textContent='';const a=document.createElement('a');a.href=em?'mailto:__EMAIL__?subject='+encodeURIComponent('Appointment request')+'&body='+encodeURIComponent(t):'https://wa.me/__WA__?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener noreferrer';a.className='btn btn-primary';a.textContent=em?'Open email with this message':'Open WhatsApp with this message';o.appendChild(a)})}}</script>"""
PAUSE = """<script>{const b=document.querySelector('.motion-toggle');if(b)b.addEventListener('click',()=>{const p=document.documentElement.classList.toggle('motion-paused');b.setAttribute('aria-pressed',p);b.title=p?'Play animation':'Pause animation';b.querySelector('path').setAttribute('d',p?'M4 2.5v11l9-5.5z':'M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z')})}</script>"""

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
        h = h.replace("<body>", '<body><div class="pvbar">Preview of the site before launch. A few details (logo artwork, fees) are still to come.</div>', 1)
        if rel == "index.html":
            h = h.replace("</title>", '</title><meta name="claude:search" content="Preview of a calm, mobile-first website for a psychiatry clinic, in navy and lime green. Visitors browse services, condition guides, visit information, FAQs and helplines, and can prepare a WhatsApp appointment message. A clinic or healthcare practice website."/>', 1)
        if rel.startswith("contact/"):
            wa = max(set(nums := re.findall(r"wa\.me/(\d+)", h)), key=nums.count)
            email = re.search(r'href="mailto:([^"?]+)', h).group(1)
            h = h.replace("</body>", WA.replace("__WA__", wa).replace("__EMAIL__", email) + "</body>", 1)
        if rel == "index.html":
            h = h.replace("</body>", PAUSE + "</body>", 1)
        out = os.path.join(dst, rel)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w").write(h)
print("ok", sum(len(f) for _,_,f in os.walk(dst)))
