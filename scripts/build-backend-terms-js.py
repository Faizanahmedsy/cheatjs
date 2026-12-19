import json
d=json.load(open('/tmp/termres.json')); cards=d['cards']
terms=[{"k":r["key"],"re":r["pat"],"def":r["defn"],"ch":cards[r["home"]][0],"sc":cards[r["home"]][1]} for r in d['res']]
open('public/visual/billu-terms.js','w').write("/* Generated: python3 scripts/check-backend-terms.py --json && python3 scripts/build-backend-terms-js.py */\nwindow.BILLU_TERMS="+json.dumps(terms,ensure_ascii=False)+";\n")
print(len(terms))
