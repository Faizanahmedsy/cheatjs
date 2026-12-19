"""Find backend terms used in a card before the card that explains them (first bold use).
Usage: python3 scripts/extract-backend-cards.py && python3 scripts/check-backend-terms.py [--json]"""
import re, json, sys
cards=json.load(open("/tmp/cards.json"))
cards.sort(key=lambda c:(c["ch"],c["idx"]))
terms=[l.rstrip("\n").split("\t") for l in open("scripts/backend-terms.tsv") if l.strip()]
import re as _re
def scene_of(c):
    m=_re.search(r"Scene (\d+)",c["ck"]); return int(m.group(1)) if m else 1
pos={(c["ch"],scene_of(c)):i for i,c in enumerate(cards)}
over={l.split("\t")[0]:(int(l.split("\t")[1]),int(l.split("\t")[2])) for l in open("scripts/backend-term-homes.tsv") if l.strip()}
res=[]
for key,pat,defn in terms:
    rx=re.compile(pat,re.I)
    home=None; first=None; uses=[]
    for i,c in enumerate(cards):
        t=c["text"]
        m=rx.search(t)
        if m and first is None: first=i
        if m: uses.append(i)
        if home is None and any(rx.search(b) for b in c["bolds"]): home=i
    if first is None: continue
    if home is None: home=first
    if key in over and over[key] in pos: home=pos[over[key]]
    gaps=[i for i in uses if i<home]
    res.append(dict(key=key,home=home,first=first,gaps=gaps,defn=defn,pat=pat))
def loc(i): c=cards[i]; return f"ch{c['ch']}.{scene_of(c)}"
bad=[r for r in res if r["gaps"]]
if "--json" in sys.argv:
    json.dump(dict(cards=[(c["ch"],scene_of(c)) for c in cards],res=res),open("/tmp/termres.json","w"))
print(f"terms found {len(res)}, with early use {len(bad)}")
for r in bad:
    c=cards[r["gaps"][0]]; m=re.search(r["pat"],c["text"],re.I); s=max(0,m.start()-50)
    print(f'{r["key"]:22} first {loc(r["gaps"][0])} explained {loc(r["home"])} | …{c["text"][s:m.end()+40]}…')
