"""Cross-check the synthetic demo with a second CSV parser. Run without -O."""
import csv, json, pathlib, hashlib, sys
P=pathlib.Path(__file__).resolve().parent
csv.field_size_limit(13000000)
def load(path):
    with path.open(encoding="utf-8-sig",newline='') as src:
        return list(csv.DictReader(src,strict=True))

def verify(root,prefix=""):
    required=("name","email","phone")
    get=lambda file:root/(prefix+file)
    a,b,r=map(load,[get("synthetic.csv"),get("output.csv"),get("review.csv")])
    s=json.loads(get("notes.json").read_text(encoding="utf-8-sig"))
    assert len(a)==5000 and 0<len(b)<=5000
    assert len(set(x["email"].strip().casefold() for x in b))==len(b)
    assert all(all(d[k].strip() for k in required) for d in b)
    assert not any('@example' in get(fname).read_text(encoding='utf-8-sig') for fname in ["review.csv","notes.json"])
    assert len(r)==len(a)-len(b)==s["duplicates_removed"]+s["validation_errors"]
    assert len({int(x["source_start_line"]) for x in r})==len(r)
    assert s['duplicates_removed']==500 and s['validation_errors']==250
    d={}
    with get("synthetic.csv").open(encoding="utf-8-sig",newline="") as src:
        reader=csv.DictReader(src)
        assert reader.fieldnames
        while True:
            lineno=reader.line_num+1
            line=next(reader,None)
            if line is None:break
            d[lineno]=line
    excluded=set()
    for x in r:
        num=int(x["source_start_line"])
        item=d[num]
        if x['reason']=='invalid':
            assert not all(item[k].strip() for k in required)
        else:
            assert x['reason']=='duplicate'
            j=int(x['kept_line'])
            assert j<num and j not in excluded
            assert d[j]['email'].strip().casefold()==item['email'].strip().casefold()
        excluded.add(num)
    assert [item for num,item in d.items() if num not in excluded]==b
    digest=hashlib.sha256(get("output.csv").read_bytes()).hexdigest()
    if not prefix:assert digest==s['output_sha256']
    print('Browser' if prefix else 'CLI',len(a),len(b),len(r),digest)
    return b
if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without optimization to enable assertions.')
    verify(pathlib.Path(sys.argv[1]))
    print('All counts, required fields and excluded line numbers match the demo.')
