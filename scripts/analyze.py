"""Щоденний аналіз каналів: reports/history.json (один знімок на день) і reports/ANALYSIS.md.
Читає лише готові REPORT.md та CHECK.md: без ключів, без запитів до YouTube.
Норма = медіана переглядів інших серій каналу в ТОМУ САМОМУ віці; заблоковані серії в норму не входять."""
import datetime as dt
import json
import re
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HIST, OUT = ROOT / "reports" / "history.json", ROOT / "reports" / "ANALYSIS.md"
SOURCES = {"FulFilms": ("reports/REPORT.md", 3, 1, 2), "Pip & Cloud": ("pip/reports/REPORT.md", 4, 3, 2)}


def when(text):
    return dt.datetime.fromisoformat(text.strip().replace(" ", "T").rstrip("Z")[:16])


def parse(text, views, privacy, publish):
    m = re.search(r"Updated: (\d{4}-\d\d-\d\d[ T]\d\d:\d\d)", text)
    if not m:
        return None
    snap = {"t": when(m[1]).isoformat(timespec="minutes"), "v": {}, "pub": {}}
    subs = re.search(r"Subscribers:\*\* (\d+)", text)
    if subs:
        snap["subs"] = int(subs[1])
    for line in text.splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if re.fullmatch(r"(ep|pip-)\d+|movie", c[0]) and len(c) > views and c[views].isdigit() and c[privacy] == "public":
            snap["v"][c[0]] = int(c[views])
            try:
                snap["pub"][c[0]] = when(c[publish]).isoformat(timespec="minutes")
            except ValueError:
                pass
    return snap


def add(history, channel, snap):
    """Один знімок на добу: пізніший замінює ранішій."""
    data = history.setdefault(channel, {"pub": {}, "days": {}})
    data["pub"].update(snap.pop("pub"))
    old = data["days"].get(snap["t"][:10])
    if not old or old["t"] <= snap["t"]:
        data["days"][snap["t"][:10]] = snap


def at_age(points, days):
    """Перегляди в заданому віці (лінійно між знімками) або None, якщо даних нема."""
    lo = [p for p in points if p[0] <= days]
    hi = [p for p in points if p[0] >= days]
    if not lo or not hi:
        return None
    (x0, y0), (x1, y1) = lo[-1], hi[0]
    return y0 if x1 == x0 else y0 + (y1 - y0) * (days - x0) / (x1 - x0)


def analyze(data, blocked):
    days = [data["days"][k] for k in sorted(data["days"])]
    now = when(days[-1]["t"])
    pts, rows = {}, []
    for k in days[-1]["v"]:
        if k in data["pub"]:
            pub = when(data["pub"][k])
            seen = [((when(d["t"]) - pub).total_seconds() / 86400, d["v"][k]) for d in days if k in d["v"]]
            pts[k] = [(0.0, 0)] + [p for p in seen if p[0] > 0]
    for k, p in pts.items():
        age, views = p[-1]
        week = at_age(p, max(age - 7, 0))
        two = at_age(p, max(age - 2, 0))
        # порівнюємо в найбільшому віці, до якого дожили щонайменше 3 інші незаблоковані серії
        peers = [q for o, q in pts.items() if o not in blocked and o != k and o != "movie"]
        x = None
        for ref in sorted({age, *(q[-1][0] for q in peers if q[-1][0] < age)}, reverse=True):
            same = [v for v in (at_age(q, ref) for q in peers) if v is not None]
            if len(same) >= 3:
                norm, mine = statistics.median(same), at_age(p, ref)
                x = mine / norm if norm >= 10 and ref >= 2 else None
                break
        rows.append({"key": k, "views": views, "age": age, "week": round(views - week),
                     "x": x, "blocked": k in blocked,
                     "stuck": k not in blocked and age > 4 and views >= 100 and views == two})
    return sorted(rows, key=lambda r: -r["views"]), now, days


def render(history, blocked):
    out = ["# Аналіз каналів", "", "×N — у скільки разів більше переглядів, ніж у звичайної серії каналу в тому самому віці. "
           "«–» означає, що серій такого віку ще замало для порівняння.", ""]
    alerts, body = [], []
    for ch, data in history.items():
        if not data["days"]:
            continue
        rows, now, days = analyze(data, blocked if ch == "FulFilms" else set())
        bad = [r["key"] for r in rows if r["blocked"]]
        stuck = [r["key"] for r in rows if r["stuck"]]
        old = [r for r in rows if r["age"] >= 5]
        if bad:
            alerts.append(f"- ⛔ **{ch}: заблоковано в усіх країнах ({len(bad)}):** {', '.join(sorted(bad))}")
        if stuck:
            alerts.append(f"- ⚠️ **{ch}: нуль нових переглядів за 2 дні:** {', '.join(sorted(stuck))}")
        if len(old) >= 5 and sum(r["views"] for r in old) < 5 * len(old):
            alerts.append(f"- ⚠️ **{ch}: YouTube майже не показує відео:** {len(old)} серій старші 5 днів, разом "
                          f"{sum(r['views'] for r in old)} переглядів")
        ago = [d for d in days if (now - when(d["t"])).total_seconds() >= 6.5 * 86400]
        subs = f" · підписники {days[-1]['subs']}" if "subs" in days[-1] else ""
        if subs and ago and "subs" in ago[-1]:
            subs += f" ({days[-1]['subs'] - ago[-1]['subs']:+d} за тиждень)"
        body += [f"## {ch}", "", f"Станом на {now:%d.%m.%Y %H:%M} UTC{subs}", "",
                 "| Серія | Перегляди | За 7 днів | ×N | Вік, днів | Стан |", "|---|---|---|---|---|---|"]
        for r in rows:
            state = "⛔ заблоковано" if r["blocked"] else "⚠️ стоїть" if r["stuck"] else "🔥 хіт" if (r["x"] or 0) >= 3 and r["views"] >= 100 else ""
            x = "–" if r["x"] is None or r["blocked"] or r["key"] == "movie" else f"×{r['x']:.1f}"
            body.append(f"| {r['key']} | {r['views']} | +{r['week']} | {x} | {r['age']:.0f} | {state} |")
        body.append("")
    return "\n".join(out + (["## Потребує уваги", ""] + alerts + [""] if alerts else []) + body)


def main():
    history = json.loads(HIST.read_text(encoding="utf-8")) if HIST.exists() else {}
    for ch, (path, *cols) in SOURCES.items():
        f = ROOT / path
        snap = parse(f.read_text(encoding="utf-8"), *cols) if f.exists() else None
        if snap:
            add(history, ch, snap)
    check = ROOT / "reports" / "CHECK.md"
    blocked = set(re.findall(r"^\| (\w+) \| \*\*BLOCKED\*\*", check.read_text(encoding="utf-8"), re.M)) if check.exists() else set()
    HIST.write_text(json.dumps(history, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    OUT.write_text(render(history, blocked), encoding="utf-8")
    print(OUT.read_text(encoding="utf-8"))


if __name__ == "__main__":
    sys.exit(main())
