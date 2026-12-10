#!/usr/bin/env python3
"""Download Wikimedia Commons images only if their licence is free (public domain, CC0, CC BY, CC BY-SA).

Usage: fetch_commons.py <out_dir> <slug>=<File:Title.jpg> [...]
One metadata request for all titles, then 960 px standard thumbnails with pauses (Commons rate-limits hard).
Writes <out_dir>/<slug>.jpg and <out_dir>/credits.json, so the credit can go into the video description.
"""
import json, sys, time, urllib.parse, urllib.request, pathlib

UA = "HistoricalShortsRenderer/1.0 (https://github.com/Otabek1121/lemo-opuscar; code-made educational videos)"
API = "https://commons.wikimedia.org/w/api.php"

def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except Exception as e:
            err = e; time.sleep(30 * (i + 1))
    raise err

def free(lic):
    l = lic.lower()
    return (l.startswith(("public domain", "pd", "cc0", "cc by")) and "-nc" not in l and "-nd" not in l)

out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
cred_path = out / "credits.json"
credits = json.loads(cred_path.read_text()) if cred_path.exists() else {}
want = dict(a.split("=", 1) for a in sys.argv[2:])
q = {"action": "query", "titles": "|".join(want.values()), "prop": "imageinfo", "iiprop": "url|extmetadata", "format": "json"}
d = json.loads(get(API + "?" + urllib.parse.urlencode(q)))
norm = {n["to"]: n["from"] for n in d["query"].get("normalized", [])}
for page in d["query"]["pages"].values():
    title = norm.get(page["title"], page["title"])
    slug = next(k for k, v in want.items() if v in (title, page["title"]))
    if "imageinfo" not in page:
        print("missing", title); continue
    ii = page["imageinfo"][0]; md = ii.get("extmetadata", {})
    lic = md.get("LicenseShortName", {}).get("value", "")
    if not free(lic):
        print("skip (licence)", title, lic); continue
    if (out / f"{slug}.jpg").exists() and slug in credits:
        print("have", slug); continue
    a, b = ii["url"].split("?")[0].split("/wikipedia/commons/", 1)
    (out / f"{slug}.jpg").write_bytes(get(f"{a}/wikipedia/commons/thumb/{b}/960px-{b.rsplit('/', 1)[1]}"))
    credits[slug] = {"file": page["title"], "licence": lic, "author": md.get("Artist", {}).get("value", ""), "url": ii["descriptionurl"]}
    cred_path.write_text(json.dumps(credits, ensure_ascii=False, indent=1))
    print("ok", slug, lic)
    time.sleep(20)
