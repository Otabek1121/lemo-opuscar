#!/usr/bin/env python3
"""All stories -> one self-contained storyboard page (out/storyboard.html) for review.
If stories/<id>/keyframes/shot-XX.png exist, they are embedded in the frames.
Usage: python3 pipeline/scripts/storyboard.py
"""
import base64, html, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ACCENT = {"01-temur-tomb": "#2bb3b1", "02-yamaguchi": "#f2efe6", "03-koepcke": "#5fbf6a",
          "04-jessop": "#7fb6ff", "05-gage": "#e98a3a"}
e = html.escape


def card(sid, i, s, sh):
    kf = ROOT / "stories" / sid / "keyframes" / f"shot-{i:02d}.png"
    if kf.exists():
        img = base64.b64encode(kf.read_bytes()).decode()
        frame = f'<img src="data:image/png;base64,{img}" alt="">'
    else:
        frame = (f'<div class="sk"><b>{e(s["framing"])}</b><span>{e(s["action"])}</span>'
                 f'<i>⟶ {e(s["camera"])}</i></div>')
    return f"""<article class="shot">
  <div class="frame">{frame}<div class="num">{i:02d}</div><div class="tc">{sh['start']:.1f}–{sh['start']+sh['duration']:.1f}s</div></div>
  <div class="vo"><p class="uz">{e(s['vo']['uz'])}</p><p class="ru">{e(s['vo']['ru'])}</p><p class="en">{e(s['vo']['en'])}</p></div>
  <div class="meta"><span>🎥 {e(s['motion'])}</span><span>🔊 {e(', '.join(s['sfx']))}</span></div>
</article>"""


def main():
    sections, nav = [], []
    for d in sorted(p for p in (ROOT / "stories").iterdir() if (p / "story.json").exists()):
        st = json.loads((d / "story.json").read_text(encoding="utf-8"))
        tls = {l: json.loads((d / f"timeline_{l}.json").read_text(encoding="utf-8")) for l in ("uz", "ru", "en")}
        dur = " · ".join(f"{l.upper()} ≈{tls[l]['durationInFrames']/30:.0f} c" for l in ("uz", "ru", "en"))
        sid = st["id"]
        nav.append(f'<a href="#{sid}" style="--a:{ACCENT.get(sid,"#ccc")}">{e(st["title"]["uz"])}</a>')
        chars = "".join(f"<li><b>{e(k)}</b>: {e(v)}</li>" for k, v in st["characters"].items())
        facts = "".join(f"<li>{e(f)}</li>" for f in st["facts"])
        srcs = "".join(f'<li><a href="{e(s)}">{e(s)}</a></li>' for s in st["sources"])
        yt = "".join(f'<li><a href="{e(s)}">{e(s)}</a></li>' for s in st["youtube_evidence"])
        cards = "".join(card(sid, i, s, sh) for i, (s, sh) in enumerate(zip(st["shots"], tls["uz"]["shots"]), 1))
        sections.append(f"""<section id="{sid}" style="--a:{ACCENT.get(sid,'#ccc')}">
<header><h2>{e(st['title']['uz'])}</h2><h3>{e(st['title']['ru'])} · {e(st['title']['en'])}</h3>
<p class="log">{e(st['logline'])}</p><p class="dur">{dur} · {len(st['shots'])} кадров · музыка: {e(st['music'])}</p></header>
<details><summary>Факты, источники, персонажи</summary><div class="cols">
<div><h4>Проверенные факты</h4><ul>{facts}</ul><p class="frm"><b>Подача:</b> {e(st['fact_framing'])}</p></div>
<div><h4>Источники</h4><ul class="links">{srcs}</ul><h4>Интерес на YouTube</h4><ul class="links">{yt}</ul>
<h4>Персонажи</h4><ul>{chars}</ul></div></div></details>
<div class="grid">{cards}</div></section>""")

    page = f"""<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Historical 3D Stories: раскадровки</title><meta name="claude:search" content="Раскадровки пяти исторических 3D Shorts в вертикальном формате 9:16. Для каждой истории карточки кадров с планом, движением камеры, озвучкой на узбекском, русском и английском, звуковыми эффектами, а также факты и источники. Тёмная страница в виде storyboard-доски."><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box}}
body{{margin:0;background:#0e1113;color:#e8e4dc;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}}
.top{{position:sticky;top:0;z-index:5;background:#0e1113ee;backdrop-filter:blur(8px);padding:14px 24px;border-bottom:1px solid #222}}
.top h1{{margin:0 0 8px;font-size:18px;letter-spacing:.3px}}.top nav{{display:flex;gap:8px;flex-wrap:wrap}}
.top nav a{{color:#0e1113;background:var(--a);padding:4px 10px;border-radius:99px;text-decoration:none;font-weight:600;font-size:13px}}
.legend{{font-size:12px;color:#9a968e;margin-top:6px}}.legend .uz{{color:#ffd84a}}
section{{padding:28px 24px 10px;border-top:4px solid var(--a)}}
header h2{{margin:0;font-size:26px;color:var(--a)}}header h3{{margin:2px 0 8px;font-weight:500;color:#b9b4aa}}
.log{{margin:0 0 4px;max-width:900px}}.dur{{color:#8d887f;font-size:13px;margin:0}}
details{{margin:14px 0;background:#161a1d;border-radius:10px;padding:10px 14px}}summary{{cursor:pointer;font-weight:600}}
.cols{{display:grid;grid-template-columns:1fr 1fr;gap:24px}}@media(max-width:800px){{.cols{{grid-template-columns:1fr}}}}
h4{{margin:12px 0 4px;color:var(--a)}}ul{{margin:0;padding-left:18px}}.links a{{color:#9cc9ff;word-break:break-all}}.frm{{color:#c9b98f}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;margin-top:16px}}
.shot{{background:#161a1d;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}}
.frame{{position:relative;aspect-ratio:9/16;background:linear-gradient(180deg,#14232b,#1f2a2d 60%,#2b2016)}}
.frame img{{width:100%;height:100%;object-fit:cover;display:block}}
.sk{{position:absolute;inset:0;padding:44px 16px 16px;display:flex;flex-direction:column;gap:10px}}
.sk b{{color:var(--a);text-transform:uppercase;font-size:12px;letter-spacing:1px}}.sk span{{font-size:14px;line-height:1.35}}
.sk i{{margin-top:auto;color:#8fb3c4;font-size:12px}}
.sk::after{{content:"";position:absolute;left:12px;right:12px;bottom:22%;border-top:1px dashed #ffffff22}}
.num{{position:absolute;top:10px;left:12px;font-weight:800;color:var(--a)}}.tc{{position:absolute;top:10px;right:12px;font-size:12px;color:#aaa}}
.vo{{padding:10px 12px 4px}}.vo p{{margin:0 0 6px}}.vo .uz{{color:#ffd84a;font-weight:600}}.vo .ru{{color:#e8e4dc}}.vo .en{{color:#9a968e;font-size:13px}}
.meta{{padding:0 12px 12px;display:flex;flex-direction:column;gap:4px;font-size:12px;color:#8d887f}}
</style></head><body>
<div class="top"><h1>Historical 3D Stories · 5 сценариев · раскадровки</h1><nav>{''.join(nav)}</nav>
<div class="legend">В каждом кадре: <span class="uz">узбекский</span> · русский · английский. Время по узбекской озвучке (оценка до записи голоса). Пунктир = граница зоны субтитров.</div></div>
{''.join(sections)}</body></html>"""
    out = ROOT / "out" / "storyboard.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(out)


if __name__ == "__main__":
    main()
