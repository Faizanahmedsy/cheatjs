import re, json, html, sys
files=["backend-1-request","backend-2-8","backend-9-12"]
out=[]
for f in files:
    s=open(f"public/visual/{f}/index.html").read()
    parts=re.split(r'<section class="chap" data-ch="(\d+)">',s)
    if len(parts)==1:
        parts=["",'1',s]  # chapter 1 file: single chapter
    for i in range(1,len(parts),2):
        ch=int(parts[i]); body=parts[i+1]
        # cut at next top-level end: stop at </section> closing chap roughly; fine for article scan
        for j,m in enumerate(re.finditer(r'<article class="card"[^>]*>(.*?)</article>',body,re.S)):
            a=m.group(1)
            ck=re.search(r'<div class="ck">(.*?)</div>',a,re.S); h2=re.search(r'<h2>(.*?)</h2>',a,re.S)
            def tx(x): return html.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',x))).strip()
            pts=[(re.search(r'<h3>(.*?)</h3>',p,re.S).group(1), tx(p)) for p in re.findall(r'<section class="pt[^"]*">(.*?)</section>',a,re.S) if re.search(r'<h3>',p)]
            bolds=[html.unescape(re.sub(r"<[^>]+>","",b)).strip().lower() for b in re.findall(r"<b>(.*?)</b>",a,re.S)]
            out.append({"bolds":bolds,"file":f,"ch":ch,"idx":j,"ck":tx(ck.group(1)) if ck else "","h2":tx(h2.group(1)) if h2 else "","text":tx(a),"pts":pts})
json.dump(out,open("/tmp/cards.json","w"))
from collections import Counter
print(len(out),Counter((c["file"],c["ch"]) for c in out))
