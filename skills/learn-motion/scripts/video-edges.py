"""Measure the left and right edge of shapes on a flat background, per video frame.

Use: python3 -I video-edges.py <video> <y1,y2,...> <out.json> [--threshold 60]

For each listed row (y in source pixels) it finds the first and last pixel that differs from
the background (the color at pixel 5,5) by more than the threshold (sum of RGB differences).
Frames stream through ffmpeg one at a time, so memory stays at one frame. No dependencies
beyond ffmpeg/ffprobe and the Python standard library.

Writes [[ [left, right], ... per row ], ... per frame ] and prints, per row, the frames where the
width is at a local minimum and maximum (the turning points to fit curves against).
"""

import json
import subprocess
import sys


def main() -> None:
    args = sys.argv[1:]
    threshold = 60
    if "--threshold" in args:
        i = args.index("--threshold")
        threshold = int(args[i + 1])
        del args[i : i + 2]
    if len(args) != 3:
        sys.exit(__doc__)
    video, rows_arg, out_path = args
    rows = [int(v) for v in rows_arg.split(",")]
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", video],
        capture_output=True, check=True, text=True,
    ).stdout.strip()
    width, height = (int(v) for v in probe.split(","))
    bad = [y for y in rows if not 0 <= y < height]
    if bad:
        sys.exit(f"rows outside the frame (height {height}): {bad}")
    frame_size = width * height * 3
    decoder = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", video, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE
    )
    frames: list[list[list[int]]] = []
    background = None
    while True:
        frame = decoder.stdout.read(frame_size)
        if len(frame) < frame_size:
            break
        if background is None:
            at = (5 * width + 5) * 3
            background = tuple(frame[at : at + 3])
        edges = []
        for y in rows:
            line = frame[y * width * 3 : (y + 1) * width * 3]
            hits = [
                x for x in range(width)
                if abs(line[x * 3] - background[0]) + abs(line[x * 3 + 1] - background[1]) + abs(line[x * 3 + 2] - background[2]) > threshold
            ]
            edges.append([hits[0], hits[-1]] if hits else [-1, -1])
        frames.append(edges)
    if decoder.wait() != 0:
        sys.exit(f"ffmpeg failed to decode {video}")
    with open(out_path, "w") as out:
        json.dump(frames, out)
    print(f"{len(frames)} frames, {width}x{height}, background {background}, wrote {out_path}")
    for k, y in enumerate(rows):
        w = [r - l for l, r in (f[k] for f in frames)]
        turns_min = [i for i in range(1, len(w) - 1) if w[i] <= w[i - 1] and w[i] < w[i + 1]]
        turns_max = [i for i in range(1, len(w) - 1) if w[i] >= w[i - 1] and w[i] > w[i + 1]]
        print(f"row y={y}: width {min(w)}..{max(w)}, minima at {turns_min[:12]}, maxima at {turns_max[:12]}")


main()
