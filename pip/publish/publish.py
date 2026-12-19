"""Pip & Cloud publisher (Claude, 14.12.2026).

Modes:
  verify   - read-only: token belongs exactly to vars.PIP_YT_CHANNEL_ID
  dry-run  - read-only: validate every package in pip/queue
  plan     - read-only: show which slot each ready package would get (no network)
  pilot    - upload pip-000 (status=test) as PRIVATE without a date; never uploads twice
  queue    - upload ready packages whose slot is within upload_ahead_days, as PRIVATE + scheduled publishAt
             (YouTube itself publishes at the slot). Requires settings.approved=true and paused=false.
  report   - refresh pip/reports/REPORT.md with status and counters
Safety: Vale's publisher and secrets are untouched; channel guard runs before any write;
a package is uploaded only if its checksums match; ledger + hidden marker tag prevent duplicates."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys

PIP = Path(__file__).resolve().parents[1]
SECRETS = ("PIP_YT_CLIENT_ID", "PIP_YT_CLIENT_SECRET", "PIP_YT_REFRESH_TOKEN")
SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly"]

def load(path):
    return json.loads(path.read_text(encoding="utf-8"))

def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def validate(folder, settings):
    if folder.is_symlink() or (folder / "meta.json").is_symlink():
        raise ValueError("unsafe package path")
    key = folder.name
    if not re.fullmatch(r"pip-[0-9]{3,}", key):
        raise ValueError("invalid package key")
    m = load(folder / "meta.json")
    if m.get("schema") != "pip-queue/1" or m.get("key") != key:
        raise ValueError("schema/key mismatch")
    if m.get("status") not in ("ready", "checked", "test", "hold"):
        raise ValueError("invalid status")
    if not isinstance(m.get("title"), str) or not 1 <= len(m["title"]) <= 100:
        raise ValueError("invalid title")
    if not isinstance(m.get("description"), str) or len(m["description"]) > 5000:
        raise ValueError("invalid description")
    tags = m.get("tags")
    if not isinstance(tags, list) or not all(isinstance(t, str) for t in tags):
        raise ValueError("invalid tags")
    if len(",".join(tags + [key])) > 450:
        raise ValueError("tags too long with marker")
    if m.get("language") != "en" or m.get("categoryId") != "1":
        raise ValueError("language/category mismatch")
    for kind, filename in (("video", "video.mp4"), ("cover", "cover.jpg")):
        path = folder / filename
        if path.is_symlink() or not path.is_file():
            raise ValueError(f"missing or unsafe {filename}")
        info = m["files"][kind]
        if info.get("name") != filename or digest(path) != info.get("sha256"):
            raise ValueError(f"checksum/name mismatch: {filename}")
        if kind == "cover" and path.stat().st_size > 2 * 1024 * 1024:
            raise ValueError("cover exceeds 2 MiB")
    if not isinstance(m.get("checks"), list) or not m["checks"]:
        raise ValueError("missing producer checks")
    if m["status"] == "hold":
        return "HOLD"
    if m.get("madeForKids") is not True or settings.get("madeForKids") is not True:
        return "BLOCKED: package must explicitly declare Made for Kids=true"
    if m["status"] == "test":
        return "TEST ONLY"
    checks = m["checks"]
    expected = ("кодек H.264: h264", "піксельний формат yuv420p: yuv420p", "обмежений діапазон (tv): tv",
                "розмір 1080×1920: 1080×1920", "30 fps: 30/1", "є звук AAC: aac")
    seconds = float(m["files"]["video"]["duration_s"])
    if not 14.9 <= seconds <= 30.1:
        raise ValueError("invalid duration")
    required = [*expected, f"тривалість: {seconds:.2f} с", "декодується без помилок",
                f"усі {round(seconds * 30)} кадрів цілі (без плиток)", "faststart"]
    if checks != ["✓ " + line for line in required]:
        raise ValueError("incomplete or failed check-video")
    if m.get("publishAfter"):
        when = datetime.fromisoformat(m["publishAfter"].replace("Z", "+00:00"))
        if when.tzinfo is None:
            raise ValueError("publishAfter must have a timezone")
    if m["status"] == "checked" and settings.get("auto_approve_checked") is not True:
        return "HOLD"
    if settings.get("approved") is not True or settings.get("paused") is not False:
        return "BLOCKED: owner launch approval/pause"
    return "READY (read-only preflight)"

def _safe_http_error(exc):
    """HttpError -> короткий опис без токенів: статус і причина з тіла відповіді."""
    status = getattr(getattr(exc, "resp", None), "status", "?")
    reason = "unknown"
    try:
        body = json.loads(exc.content.decode("utf-8"))
        errs = body.get("error", {}).get("errors") or [{}]
        reason = errs[0].get("reason") or body.get("error", {}).get("status") or reason
    except Exception:
        pass
    return f"HTTP {status} ({reason})"


def verify_channel():
    """Read-only: перевіряє, що OAuth-токен належить саме каналу PIP_YT_CHANNEL_ID.
    Друкує лише публічні дані (ID і назви каналів), ніколи не друкує токени чи секрети."""
    missing = [k for k in (*SECRETS, "PIP_YT_CHANNEL_ID") if not os.getenv(k)]
    if missing:
        raise ValueError("Missing GitHub configuration: " + ", ".join(missing))
    expected = os.environ["PIP_YT_CHANNEL_ID"].strip()
    print(f"Expected channel ID (vars.PIP_YT_CHANNEL_ID): {expected!r} (length {len(expected)})")
    if not re.fullmatch(r"UC[A-Za-z0-9_-]{22}", expected):
        raise ValueError("Invalid expected channel ID format (must be UC + 22 chars)")
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    creds = Credentials(None, refresh_token=os.environ[SECRETS[2]],
                        client_id=os.environ[SECRETS[0]],
                        client_secret=os.environ[SECRETS[1]],
                        token_uri="https://oauth2.googleapis.com/token", scopes=SCOPES)
    creds.refresh(Request())
    granted = getattr(creds, "granted_scopes", None)
    print("OAuth refresh: OK")
    if granted:
        print("Granted scopes:", " ".join(sorted(granted)))
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)

    # 1) Які канали належать власнику токена
    try:
        mine = yt.channels().list(part="id,snippet", mine=True, maxResults=50).execute()
    except HttpError as exc:
        raise ValueError("channels.list(mine=true) failed: " + _safe_http_error(exc))
    items = mine.get("items", [])
    print(f"channels.list(mine=true) returned {len(items)} channel(s)")
    for ch in items:
        sn = ch.get("snippet", {})
        print(f"  - {ch['id']}  title={sn.get('title')!r}  customUrl={sn.get('customUrl')!r}")

    # 2) Чи існує очікуваний канал і як він називається (публічні дані)
    try:
        exp = yt.channels().list(part="id,snippet", id=expected).execute().get("items", [])
    except HttpError as exc:
        exp = []
        print("channels.list(id=expected) failed: " + _safe_http_error(exc))
    if exp:
        sn = exp[0].get("snippet", {})
        print(f"Expected channel exists: {exp[0]['id']}  title={sn.get('title')!r}  customUrl={sn.get('customUrl')!r}")
    else:
        print("Expected channel ID was NOT found on YouTube (typo or deleted channel?)")

    # 3) Висновок — захист від чужого каналу лишається
    ids = [ch["id"] for ch in items]
    if len(items) == 1 and ids[0] == expected:
        print("Authorized channel:", items[0]["snippet"]["title"], expected)
        return
    if not items:
        reason = ("NO CHANNEL: the token belongs to a Google identity without a YouTube channel. "
                  "Most likely the consent screen was approved as the Google account itself, not as the "
                  "'Pip & Cloud' channel (brand account). Re-authorize and pick the channel.")
    elif expected in ids:
        reason = f"AMBIGUOUS: token sees {len(items)} channels including the expected one."
    elif not exp:
        reason = "WRONG ID: expected channel ID does not exist; check vars.PIP_YT_CHANNEL_ID."
    else:
        reason = (f"WRONG CHANNEL: token belongs to {ids}, expected {expected}. "
                  "Re-authorize and pick the 'Pip & Cloud' channel on the consent screen.")
    raise ValueError(reason)

# ---------------- publishing ----------------
from datetime import datetime, timedelta, timezone
import time

LEDGER = PIP / "publish" / "ledger.json"
REPORT = PIP / "reports" / "REPORT.md"


def now():
    return datetime.now(timezone.utc).replace(microsecond=0)


def iso(dt):
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def load_ledger():
    return load(LEDGER) if LEDGER.exists() else {}


def save_ledger(ledger):
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    LEDGER.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def slot_times(settings, after):
    """Next publish slots after `after`. settings.slots = {"weekday": ["22:00"], "weekend": ["14:00"]} (UTC)."""
    slots = settings.get("slots") or {}
    wk = slots.get("weekday", ["22:00"])
    we = slots.get("weekend", ["14:00"])
    day = after.date()
    for _ in range(400):
        for hm in (we if day.weekday() >= 5 else wk):
            h, m = map(int, hm.split(":"))
            t = datetime(day.year, day.month, day.day, h, m, tzinfo=timezone.utc)
            if t > after:
                yield t
        day += timedelta(days=1)


def ordered_ready(settings, ledger):
    folders = {p.name: p for p in sorted((PIP / "queue").iterdir()) if p.is_dir()}
    order = dict.fromkeys([*settings.get("order", []), *folders])
    for key in order:
        if key not in folders or ledger.get(key, {}).get("videoId") or key == settings.get("pilotKey"):
            continue
        folder = folders[key]
        try:
            verdict = validate(folder, settings)
            if verdict.startswith("BLOCKED: package"):
                raise ValueError(verdict)
            if not verdict.startswith("READY"):
                continue
            meta = load(folder / "meta.json")
        except (ValueError, KeyError, TypeError, AttributeError, OSError):
            print(f"Потрібен власник: {key} — перевірка пакета не пройдена")
            ledger[key] = {"state": "check_failed"}
            continue
        ledger[key] = {"state": "queued", "sha256": meta["files"]["video"]["sha256"]}
        yield key, folder, meta


def plan(settings, ledger, t=None):
    """Assign slots to not-yet-scheduled ready packages, after the last scheduled one."""
    t = t or now()
    lead = timedelta(minutes=int(settings.get("min_lead_minutes", 90)))
    start = t + lead
    if settings.get("startAfter"):
        start = max(start, datetime.fromisoformat(settings["startAfter"].replace("Z", "+00:00")))
    taken = [datetime.fromisoformat(e["publishAt"].replace("Z", "+00:00")) for e in ledger.values() if e.get("publishAt")]
    if taken:
        start = max(start, max(taken))
    # Закріплені дати (meta.publishAfter, напр. Різдво) — точно в свій час; звичайні серії ці дні оминають.
    pending = [(k, f, m) for k, f, m in ordered_ready(settings, ledger)]
    pinned = []
    for k, f, m in pending:
        if m.get("publishAfter"):
            pt = datetime.fromisoformat(m["publishAfter"].replace("Z", "+00:00"))
            pinned.append((k, f, m, max(pt, t + lead)))
    pinned_days = {p[3].date() for p in pinned}
    gen = (x for x in slot_times(settings, start) if x.date() not in pinned_days)
    out = [(k, f, m, next(gen)) for k, f, m in pending if not m.get("publishAfter")]
    return sorted(out + pinned, key=lambda x: x[3])


def youtube_client():
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=os.environ[SECRETS[2]], client_id=os.environ[SECRETS[0]],
                        client_secret=os.environ[SECRETS[1]], token_uri="https://oauth2.googleapis.com/token", scopes=SCOPES)
    creds.refresh(Request())
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def body_for(m, key, publish_at=None, privacy="private"):
    status = {"privacyStatus": privacy, "selfDeclaredMadeForKids": m["madeForKids"] is True,
              "containsSyntheticMedia": bool(m.get("containsSyntheticMedia", False)),
              "license": "youtube", "embeddable": True}
    if publish_at:
        status["publishAt"] = publish_at
    return {"snippet": {"title": m["title"], "description": m["description"], "tags": m["tags"] + [key],
                        "categoryId": m.get("categoryId", "1"), "defaultLanguage": m.get("language", "en")},
            "status": status}


def upload(yt, path, body):
    from googleapiclient.http import MediaFileUpload
    from googleapiclient.errors import HttpError
    media = MediaFileUpload(str(path), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media, notifySubscribers=True)
    resp, tries = None, 0
    while resp is None:
        try:
            st, resp = req.next_chunk()
            if st:
                print(f"  {int(st.progress() * 100)}%")
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and tries < 6:
                tries += 1
                time.sleep(2 ** tries)
                continue
            raise ValueError("upload failed: " + _safe_http_error(e))
    return resp


def uploads_playlist(yt):
    ch = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]
    return ch["contentDetails"]["relatedPlaylists"]["uploads"]


def find_by_marker(yt, marker):
    """Crash-safety: find an already uploaded video by its hidden marker tag."""
    pl = uploads_playlist(yt)
    ids = [i["contentDetails"]["videoId"] for i in
           yt.playlistItems().list(part="contentDetails", playlistId=pl, maxResults=50).execute().get("items", [])]
    if not ids:
        return None
    for v in yt.videos().list(part="snippet,status", id=",".join(ids)).execute().get("items", []):
        if marker in v["snippet"].get("tags", []):
            return v
    return None


def set_thumbnail_if_ready(yt, key, folder, entry):
    from googleapiclient.http import MediaFileUpload
    from googleapiclient.errors import HttpError
    if entry.get("thumbnail_set") or not entry.get("videoId"):
        return
    v = yt.videos().list(part="processingDetails", id=entry["videoId"]).execute().get("items", [])
    st = v[0].get("processingDetails", {}).get("processingStatus") if v else None
    if st != "succeeded":
        print(f"  {key}: processing={st}, thumbnail later")
        return
    try:
        yt.thumbnails().set(videoId=entry["videoId"], media_body=MediaFileUpload(str(folder / "cover.jpg"))).execute()
        entry["thumbnail_set"] = iso(now())
        entry.pop("thumbnail_error", None)
        print(f"  {key}: thumbnail set")
    except HttpError as e:
        entry["thumbnail_error"] = _safe_http_error(e)  # e.g. 403 when the channel is not phone-verified
        print(f"  {key}: thumbnail not set: {entry['thumbnail_error']}")


def do_upload(yt, key, folder, m, ledger, publish_at=None):
    settings = load(PIP / "settings.json")
    verdict = validate(folder, settings)
    if not (verdict.startswith("READY") if publish_at else verdict == "TEST ONLY"):
        raise ValueError(f"{key}: {verdict}")
    existing = find_by_marker(yt, key)
    if existing:
        print(f"  {key}: already on YouTube as {existing['id']} — recording, not uploading again")
        ledger[key] = {"videoId": existing["id"], "state": "reconciled", "publishAt": existing["status"].get("publishAt") or publish_at}
        return ledger[key]
    resp = upload(yt, folder / "video.mp4", body_for(m, key, publish_at))
    ledger[key] = {"videoId": resp["id"], "state": ("scheduled" if publish_at else "private-test"),
                   "publishAt": publish_at, "uploaded": iso(now())}
    save_ledger(ledger)  # save after every upload
    print(f"  {key}: uploaded {resp['id']} " + ((f"scheduled {publish_at}" if publish_at else "(private, no date)")))
    return ledger[key]


def write_report(yt, ledger):
    ids = [e["videoId"] for e in ledger.values() if e.get("videoId")]
    stats = {}
    for i in range(0, len(ids), 50):
        for v in yt.videos().list(part="status,statistics", id=",".join(ids[i:i + 50])).execute().get("items", []):
            stats[v["id"]] = v
    lines = ["# Pip & Cloud — report", "", f"Updated: {iso(now())}. Made for Kids videos have no comments and no bell; "
             "watch Studio → Analytics for retention.", "", "| Key | State | Publish (UTC) | Privacy | Views | Likes | Thumbnail | Link |",
             "|---|---|---|---|---|---|---|---|"]
    for k in sorted(ledger):
        e = ledger[k]
        if not e.get("videoId"):
            state = "Потрібен власник" if e.get("state") == "check_failed" else e.get("state")
            lines.append(f"| {k} | {state} | – | – | – | – | – | – |")
            continue
        v = stats.get(e.get("videoId"), {})
        st, sc = v.get("status", {}), v.get("statistics", {})
        thumb = "✓" if e.get("thumbnail_set") else (e.get("thumbnail_error") or "…")
        lines.append(f"| {k} | {e.get('state')} | {e.get('publishAt') or '–'} | {st.get('privacyStatus', '?')} | "
                     f"{sc.get('viewCount', '–')} | {sc.get('likeCount', '–')} | {thumb} | https://youtu.be/{e.get('videoId')} |")
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"report: {len(ledger)} item(s)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", required=True, choices=["verify", "dry-run", "plan", "pilot", "queue", "report"])
    args = parser.parse_args()
    if args.mode == "verify":
        verify_channel()
        return
    settings = load(PIP / "settings.json")
    if args.mode == "dry-run":
        errors = 0
        for folder in sorted((PIP / "queue").iterdir()):
            if not folder.is_dir():
                continue
            try:
                if folder.is_symlink():
                    raise ValueError("unsafe folder")
                result = validate(folder, settings)
                if result.startswith("BLOCKED: package"):
                    raise ValueError(result)
                print(folder.name, result)
            except (ValueError, KeyError, TypeError, OSError) as exc:
                print("Потрібен власник:", folder.name, "INVALID:", type(exc).__name__)
                errors += 1
        if errors:
            raise SystemExit(1)
        print("Read-only dry-run complete; no upload attempted.")
        return
    ledger = load_ledger()
    if args.mode == "plan":
        for k, _, m, t in plan(settings, ledger):
            print(f"{k}  {iso(t)}  {t.strftime('%a')}  {m['title']}")
        print("Plan only; nothing uploaded.")
        return
    # Усі режими нижче пишуть у YouTube або читають статистику: спершу захист каналу.
    verify_channel()
    yt = youtube_client()
    if args.mode == "pilot":
        key = settings.get("pilotKey", "pip-000")
        folder = PIP / "queue" / key
        m = load(folder / "meta.json")
        if m.get("status") != "test":
            raise ValueError(f"pilot package {key} must have status=test")
        validate(folder, settings)  # checksums, schema
        if ledger.get(key, {}).get("videoId"):
            print(f"pilot {key} already uploaded: https://youtu.be/{ledger[key]['videoId']}")
        else:
            do_upload(yt, key, folder, m, ledger)
            print(f"Pilot uploaded as PRIVATE: https://youtu.be/{ledger[key]['videoId']} — check it in YouTube Studio.")
        save_ledger(ledger)
        return
    if args.mode == "queue":
        if settings.get("approved") is not True or settings.get("paused") is not False:
            print("Queue is locked: approved must be true and paused false in pip/settings.json. Nothing uploaded.")
        else:
            ahead = now() + timedelta(days=int(settings.get("upload_ahead_days", 2)))
            budget = int(settings.get("max_uploads_per_run", 2))
            for k, folder, m, t in plan(settings, ledger):
                if budget <= 0:
                    break
                if t > ahead:
                    continue
                do_upload(yt, k, folder, m, ledger, iso(t))
                budget -= 1
        for k, e in ledger.items():
            folder = PIP / "queue" / k
            if folder.exists():
                set_thumbnail_if_ready(yt, k, folder, e)
        save_ledger(ledger)
    write_report(yt, ledger)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # OAuth exception details can contain sensitive data: do not print them.
        print("Preflight failed:", str(exc) if isinstance(exc, ValueError) else type(exc).__name__)
        sys.exit(1)
