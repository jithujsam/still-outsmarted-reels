#!/usr/bin/env python3
"""
Reusable SFX Pipeline for @still_outsmarted Reels (Puzzle 06+)

Priority order per cue:
  1. Local licensed library (e.g. Clipwing Real SFX 78 CC0 UI sounds or custom folder)
  2. earshot CLI (`earshot make "<prompt>"`) — CPU-only, 922 MIT/PD designs, no API key
  3. Openverse API (`api.openverse.org/v1/audio/`) — CC0/PDM only, cached locally with backoff
  4. Built-in procedural Python fallback (pop, whoosh, tick, chime) so builds never block

Usage:
  python3 templates/sfx_pipeline.py --cues cues.json --duration 65.0 --out audio/sfx.wav
  python3 templates/sfx_pipeline.py --fetch-openverse "soft whoosh" --out audio/whoosh.mp3
  python3 templates/sfx_pipeline.py --earshot-film-set audio/film_sfx
"""
import argparse
import json
import math
import pathlib
import random
import shutil
import struct
import subprocess
import time
import urllib.parse
import urllib.request
import wave

SR = 44100


def fetch_openverse_cc0(query: str, out_path: pathlib.Path, max_retries: int = 3) -> dict | None:
    """Query Openverse Audio API for CC0/PDM sounds only, with backoff on HTTP 429."""
    params = urllib.parse.urlencode({"q": query, "license": "cc0,pdm", "page_size": 5})
    url = f"https://api.openverse.org/v1/audio/?{params}"
    headers = {"User-Agent": "still-outsmarted-reels/1.0"}

    for attempt in range(max_retries):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=10) as r:
                data = json.loads(r.read().decode())
            results = data.get("results", [])
            if not results:
                return None
            # Prefer shortest clean clip under 4s
            results.sort(key=lambda x: x.get("duration") or 99999)
            pick = results[0]
            dl_url = pick.get("url")
            if not dl_url:
                return None
            out_path.parent.mkdir(parents=True, exist_ok=True)
            dl_req = urllib.request.Request(dl_url, headers=headers)
            with urllib.request.urlopen(dl_req, timeout=15) as dr:
                out_path.write_bytes(dr.read())
            return {
                "source": "openverse",
                "title": pick.get("title"),
                "license": pick.get("license"),
                "license_url": pick.get("license_url"),
                "creator": pick.get("creator"),
                "url": pick.get("foreign_landing_url") or dl_url,
                "file": str(out_path),
            }
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < max_retries - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            print(f"[openverse] HTTP {e.code} for '{query}'")
            return None
        except Exception as e:
            print(f"[openverse] Error for '{query}': {e}")
            return None
    return None


def make_earshot_sfx(prompt: str, out_path: pathlib.Path) -> bool:
    """Render a sound with earshot CLI if installed (CPU-only, MIT)."""
    if not shutil.which("earshot"):
        return False
    out_path.parent.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(["earshot", "make", prompt, "-o", str(out_path)], capture_output=True, text=True)
    if res.returncode == 0 and out_path.exists():
        print(f"[earshot] {res.stdout.strip().splitlines()[0]}")
        return True
    print(f"[earshot] failed: {res.stderr.strip()}")
    return False


def make_earshot_film_set(out_dir: pathlib.Path) -> bool:
    """Generate earshot's 17 built-in motion-design film sounds."""
    if not shutil.which("earshot"):
        print("[earshot] CLI not installed. Install with: pip install 'earshot @ git+https://github.com/Leonxlnx/earshot'")
        return False
    out_dir.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(["earshot", "make", "--set", "film", "-o", str(out_dir), "--format", "wav"], text=True)
    return res.returncode == 0


# Procedural fallback generators (44.1 kHz mono float buffer)
def _add_pop(buf, t0, freq=560, dur=0.09, amp=0.14):
    i0, m, n = int(t0 * SR), int(dur * SR), len(buf)
    for k in range(m):
        if i0 + k >= n:
            break
        u = k / m
        env = math.sin(math.pi * u) * math.exp(-u * 6.0)
        f = freq * (1.0 - 0.35 * u)
        buf[i0 + k] += amp * env * math.sin(2 * math.pi * f * (k / SR))


def _add_whoosh(buf, t0, dur=0.28, amp=0.08):
    i0, m, n = int(t0 * SR), int(dur * SR), len(buf)
    rng = random.Random(int(t0 * 1000))
    prev = 0.0
    for k in range(m):
        if i0 + k >= n:
            break
        u = k / m
        env = math.sin(math.pi * u) ** 1.4
        prev = 0.86 * prev + 0.14 * rng.uniform(-1, 1)
        buf[i0 + k] += amp * env * prev * 2.2


def _add_chime(buf, t0, freqs=(523.25, 659.25, 783.99), dur=0.80, amp=0.10):
    i0, m, n = int(t0 * SR), int(dur * SR), len(buf)
    for k in range(m):
        if i0 + k >= n:
            break
        u = k / m
        env = (1.0 - math.exp(-u * 40.0)) * math.exp(-u * 4.2)
        s = sum(math.sin(2 * math.pi * f * (k / SR)) for f in freqs) / len(freqs)
        buf[i0 + k] += amp * env * s


def _add_tick(buf, t0, freq=1100, dur=0.04, amp=0.09):
    i0, m, n = int(t0 * SR), int(dur * SR), len(buf)
    for k in range(m):
        if i0 + k >= n:
            break
        u = k / m
        buf[i0 + k] += amp * math.exp(-u * 14.0) * math.sin(2 * math.pi * freq * (k / SR))


def build_fallback_stem(cues: list[dict], duration: float, out_wav: pathlib.Path):
    """Build a frame-accurate 44.1 kHz mono WAV SFX stem from a list of {t, type, amp?} cues."""
    buf = [0.0] * int(round(duration * SR))
    for cue in cues:
        t = float(cue["t"])
        kind = cue.get("type", "pop")
        amp = float(cue.get("amp", 1.0))
        if kind == "pop":
            _add_pop(buf, t, freq=float(cue.get("freq", 560)), amp=0.14 * amp)
        elif kind == "whoosh":
            _add_whoosh(buf, t, dur=float(cue.get("dur", 0.28)), amp=0.08 * amp)
        elif kind == "chime":
            _add_chime(buf, t, dur=float(cue.get("dur", 0.80)), amp=0.10 * amp)
        elif kind == "tick":
            _add_tick(buf, t, freq=float(cue.get("freq", 1100)), amp=0.09 * amp)

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        raw = bytearray()
        for s in buf:
            v = max(-32767, min(32767, int(s * 32767)))
            raw += struct.pack("<h", v)
        w.writeframes(raw)
    print(f"[fallback] Wrote {len(cues)} cues -> {out_wav}")


def main():
    ap = argparse.ArgumentParser(description="@still_outsmarted SFX Pipeline")
    ap.add_argument("--fetch-openverse", help="Fetch a CC0/PDM sound from Openverse")
    ap.add_argument("--earshot-make", help="Generate a single sound via earshot CLI")
    ap.add_argument("--earshot-film-set", help="Generate earshot's 17 film SFX into a directory")
    ap.add_argument("--cues", help="JSON file of [{t, type, amp?}] cues for fallback WAV stem")
    ap.add_argument("--duration", type=float, default=60.0)
    ap.add_argument("--out", help="Output file path")
    args = ap.parse_args()

    if args.earshot_film_set:
        ok = make_earshot_film_set(pathlib.Path(args.earshot_film_set))
        raise SystemExit(0 if ok else 1)
    if args.earshot_make:
        if not args.out:
            ap.error("--out is required with --earshot-make")
        ok = make_earshot_sfx(args.earshot_make, pathlib.Path(args.out))
        raise SystemExit(0 if ok else 1)
    if args.fetch_openverse:
        if not args.out:
            ap.error("--out is required with --fetch-openverse")
        meta = fetch_openverse_cc0(args.fetch_openverse, pathlib.Path(args.out))
        if meta:
            print(json.dumps(meta, indent=2))
            return
        raise SystemExit(1)
    if args.cues:
        if not args.out:
            ap.error("--out is required with --cues")
        cues = json.loads(pathlib.Path(args.cues).read_text())
        build_fallback_stem(cues, args.duration, pathlib.Path(args.out))
        return
    ap.print_help()


if __name__ == "__main__":
    main()
