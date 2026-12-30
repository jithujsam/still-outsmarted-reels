#!/usr/bin/env python3
"""
qa_motion.py — Automated 2 fps grayscale hero motion & bitrate audit for @still_outsmarted reels.

Checks:
  1. Hero motion diff at 2 fps (180x320 grayscale, caption band cropped out: default y < 240).
  2. Total frozen hero percentage (default par: < 5.0%).
  3. Longest static hold where mean abs diff < 0.08 (default par: 0 holds >= 2.5s).
  4. Video bitrate via ffprobe (default par: >= 2.2 Mbps).

Usage:
  python3 templates/qa_motion.py path/to/export.mp4
  python3 templates/qa_motion.py path/to/export.mp4 --max-frozen 5.0 --min-mbps 2.2 --max-hold 2.5 --crop-h 240
"""

import argparse
import json
import subprocess
import sys


def get_video_info(video_path: str) -> dict:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,r_frame_rate,bit_rate,duration",
        "-show_entries",
        "format=bit_rate,duration",
        "-of",
        "json",
        video_path,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    stream = data["streams"][0]
    fmt = data.get("format", {})
    bit_rate = stream.get("bit_rate") or fmt.get("bit_rate") or "0"
    duration = stream.get("duration") or fmt.get("duration") or "0"
    return {
        "width": int(stream.get("width", 0)),
        "height": int(stream.get("height", 0)),
        "fps": stream.get("r_frame_rate", "?"),
        "mbps": int(bit_rate) / 1_000_000,
        "duration": float(duration),
    }


def analyze_motion(video_path: str, crop_h: int = 240, diff_thresh: float = 0.08, max_hold_sec: float = 2.5):
    w, h = 180, crop_h
    vf = f"fps=2,scale=180:320,crop=180:{crop_h}:0:0,format=gray"
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        video_path,
        "-vf",
        vf,
        "-f",
        "rawvideo",
        "-",
    ]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    frame_size = w * h
    n_frames = len(raw) // frame_size
    if n_frames < 2:
        raise ValueError(f"Expected >= 2 frames, got {n_frames}")

    frozen_pairs = 0
    total_pairs = n_frames - 1
    run_pairs = 0
    run_start_idx = 0
    holds = []

    for i in range(total_pairs):
        a = raw[i * frame_size : (i + 1) * frame_size]
        b = raw[(i + 1) * frame_size : (i + 2) * frame_size]
        mad = sum(abs(x - y) for x, y in zip(a, b)) / frame_size
        if mad < diff_thresh:
            frozen_pairs += 1
            if run_pairs == 0:
                run_start_idx = i
            run_pairs += 1
        else:
            if run_pairs > 0:
                hold_sec = run_pairs * 0.5
                if hold_sec >= max_hold_sec:
                    holds.append((run_start_idx * 0.5, (i + 1) * 0.5, hold_sec))
                run_pairs = 0

    if run_pairs > 0:
        hold_sec = run_pairs * 0.5
        if hold_sec >= max_hold_sec:
            holds.append((run_start_idx * 0.5, total_pairs * 0.5, hold_sec))

    frozen_pct = (frozen_pairs / total_pairs) * 100.0
    return {
        "frames": n_frames,
        "frozen_pct": frozen_pct,
        "frozen_pairs": frozen_pairs,
        "total_pairs": total_pairs,
        "holds": holds,
    }


def main():
    parser = argparse.ArgumentParser(description="Audit hero motion & bitrate for @still_outsmarted reels.")
    parser.add_argument("video", help="Path to rendered MP4 file")
    parser.add_argument("--max-frozen", type=float, default=5.0, help="Max allowed frozen hero %% (default: 5.0)")
    parser.add_argument("--min-mbps", type=float, default=2.2, help="Min allowed video bitrate in Mbps (default: 2.2)")
    parser.add_argument("--max-hold", type=float, default=2.5, help="Flag static holds >= N seconds (default: 2.5)")
    parser.add_argument("--crop-h", type=int, default=240, help="Crop height at 180x320 to exclude captions (default: 240)")
    parser.add_argument("--diff-thresh", type=float, default=0.08, help="Mean abs pixel diff threshold (default: 0.08)")
    args = parser.parse_args()

    info = get_video_info(args.video)
    motion = analyze_motion(args.video, crop_h=args.crop_h, diff_thresh=args.diff_thresh, max_hold_sec=args.max_hold)

    print(f"File     : {args.video}")
    print(f"Specs    : {info['width']}x{info['height']} | {info['fps']} fps | {info['duration']:.2f}s | {info['mbps']:.2f} Mbps")
    print(f"Motion   : {motion['frozen_pct']:.1f}% frozen ({motion['frozen_pairs']}/{motion['total_pairs']} pairs < {args.diff_thresh})")
    print(f"Holds>={args.max_hold}s: {len(motion['holds'])}")
    for start, end, dur in motion["holds"]:
        print(f"  - {start:.1f}s -> {end:.1f}s ({dur:.1f}s)")

    failed = []
    if motion["frozen_pct"] >= args.max_frozen:
        failed.append(f"frozen {motion['frozen_pct']:.1f}% >= {args.max_frozen:.1f}%")
    if motion["holds"]:
        failed.append(f"{len(motion['holds'])} static hold(s) >= {args.max_hold:.1f}s")
    if info["mbps"] < args.min_mbps:
        failed.append(f"bitrate {info['mbps']:.2f} Mbps < {args.min_mbps:.2f} Mbps")

    if failed:
        print(f"RESULT   : FAIL ({', '.join(failed)})")
        sys.exit(1)
    print("RESULT   : PASS")


if __name__ == "__main__":
    main()
