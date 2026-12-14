"""Оновлює метадані й обкладинку пакета в pip/queue без перекодування відео.
Джерело правди — episodes/pip-NNN.json. Запуск: python3 scripts/refresh-meta.py [pip-001 ...]"""
import hashlib, json, subprocess, sys
from pathlib import Path
STUDIO = Path(__file__).resolve().parents[1]
QUEUE = STUDIO.parent / "queue"
BASE_TAGS = ["pip and cloud", "kids cartoon", "cartoons for toddlers", "cartoon for kids", "animated short", "paper animation", "preschool"]
FOOTER = ("\n\nPip & Cloud are two little friends who solve tiny problems together. No words needed, "
          "so every kiddo can follow along. Great for snack time, car rides or winding down before nap time.\n\n{lesson}\n\n#shorts #kidscartoon #pipandcloud")
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
keys = sys.argv[1:] or sorted(p.stem for p in (STUDIO / "episodes").glob("pip-0*.json") if p.stem != "pip-000")
for key in keys:
    ep = json.loads((STUDIO / "episodes" / f"{key}.json").read_text())
    pkg = QUEUE / key
    meta = json.loads((pkg / "meta.json").read_text())
    if meta.get("videoId"):
        print("skip (already uploaded):", key); continue
    png = STUDIO / "output" / f"{key}.png"
    if png.exists():
        for q in (3, 5, 8, 12):
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(png), "-vf", "scale=1080:1920", "-q:v", str(q), str(pkg / "cover.jpg")], check=True)
            if (pkg / "cover.jpg").stat().st_size <= 2 * 1024 * 1024: break
    tags = BASE_TAGS + [t for t in ep["tags"] if t not in BASE_TAGS]
    while len(",".join(tags + [key])) > 440: tags.pop()
    desc = ep["hook"] + FOOTER.format(lesson=ep["lesson"])
    assert len(ep["title"]) <= 100 and len(desc) <= 5000
    meta.update(title=ep["title"], description=desc, tags=tags, madeForKids=True)
    meta["files"]["cover"].update(sha256=sha(pkg / "cover.jpg"), bytes=(pkg / "cover.jpg").stat().st_size)
    if sha(pkg / "video.mp4") != meta["files"]["video"]["sha256"]:
        raise SystemExit(f"{key}: video checksum mismatch")
    (pkg / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
    print(f"✓ {key}: {ep['title']}  ({len(tags)} tags, cover {(pkg / 'cover.jpg').stat().st_size // 1024} KB)")
