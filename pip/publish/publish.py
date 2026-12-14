"""Pip publisher phase 1: strict read-only channel and queue preflight."""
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
    key = folder.name
    if not re.fullmatch(r"pip-[0-9]{3,}", key):
        raise ValueError("invalid package key")
    m = load(folder / "meta.json")
    if m.get("schema") != "pip-queue/1" or m.get("key") != key:
        raise ValueError("schema/key mismatch")
    if m.get("status") not in ("ready", "test", "hold"):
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
    if settings.get("approved") is not True or settings.get("paused") is not False:
        return "BLOCKED: owner launch approval/pause"
    return "READY (read-only preflight)"

def verify_channel():
    missing = [k for k in (*SECRETS, "PIP_YT_CHANNEL_ID") if not os.getenv(k)]
    if missing:
        raise ValueError("Missing GitHub configuration: " + ", ".join(missing))
    expected = os.environ["PIP_YT_CHANNEL_ID"].strip()
    if not re.fullmatch(r"UC[A-Za-z0-9_-]{22}", expected):
        raise ValueError("Invalid expected channel ID")
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=os.environ[SECRETS[2]],
                        client_id=os.environ[SECRETS[0]],
                        client_secret=os.environ[SECRETS[1]],
                        token_uri="https://oauth2.googleapis.com/token", scopes=SCOPES)
    creds.refresh(Request())
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    channels = yt.channels().list(part="id,snippet", mine=True).execute().get("items", [])
    if len(channels) != 1 or channels[0]["id"] != expected:
        raise ValueError("WRONG CHANNEL: token does not uniquely match PIP_YT_CHANNEL_ID")
    print("Authorized channel:", channels[0]["snippet"]["title"], expected)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", required=True, choices=["verify", "dry-run"])
    args = parser.parse_args()
    if args.mode == "verify":
        verify_channel()
        return
    settings = load(PIP / "settings.json")
    errors = 0
    for folder in sorted((PIP / "queue").iterdir()):
        if not folder.is_dir():
            continue
        try:
            if folder.is_symlink():
                raise ValueError("unsafe folder")
            print(folder.name, validate(folder, settings))
        except (ValueError, KeyError, TypeError, OSError) as exc:
            print(folder.name, "INVALID:", str(exc))
            errors += 1
    if errors:
        raise SystemExit(1)
    print("Read-only dry-run complete; no upload attempted.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # OAuth exception details can contain sensitive data: do not print them.
        print("Preflight failed:", str(exc) if isinstance(exc, ValueError) else type(exc).__name__)
        sys.exit(1)
