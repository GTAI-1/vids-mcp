#!/usr/bin/env python3
"""Fade a robot's glowing eyes and chest screen to dark in the edit, for when a model will not do it.

Works by colour on the live frames, so nothing needs tracking: cyan glow inside a head box, red glow inside a chest box.
usage: lights-out.py IN OUT START FADE_FROM FADE_TO HEADBOX CHESTBOX   (seconds; boxes are x0,y0,x1,y1 at full size)
"""
import subprocess, sys
import numpy as np

src, out, start, f0, f1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
head = [int(v) for v in sys.argv[6].split(",")]
chest = [int(v) for v in sys.argv[7].split(",")]
W, H, FPS = 1920, 1080, 24


def blur(a, r):
    """Fast box blur, three passes, close enough to a gaussian for a soft mask."""
    for _ in range(3):
        for axis in (0, 1):
            c = np.cumsum(np.insert(a, 0, 0, axis=axis), axis=axis)
            n = a.shape[axis]
            lo = np.clip(np.arange(n) - r, 0, n)
            hi = np.clip(np.arange(n) + r + 1, 0, n)
            a = (np.take(c, hi, axis) - np.take(c, lo, axis)) / (2 * r + 1)
    return a


dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(start), "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-ss", str(start), "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", out], stdin=subprocess.PIPE)
i = 0
eye = None
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    t = start + i / FPS
    x = np.clip((t - f0) / (f1 - f0), 0, 1)
    k = x * x * (3 - 2 * x)
    px = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
    if k > 0:
        # Eyes: the box around them is repainted from the visor just outside it, so its shading carries across with no
        # ring and no flat patch. The box follows the eyes, smoothed so it does not jitter.
        x0, y0, x1, y1 = head
        v = px[y0:y1, x0:x1].copy()
        core = np.minimum(v[..., 1], v[..., 2]) - v[..., 0] > 35
        if core.sum() > 20:
            ys, xs = np.where(core)
            now = np.array([xs.min(), ys.min(), xs.max(), ys.max()], float)
            eye = now if eye is None else eye * 0.6 + now * 0.4
        if eye is not None:
            yy, xx = np.ogrid[: v.shape[0], : v.shape[1]]
            def box(e, pad, soft):
                return np.clip((xx - (e[0] - pad)) / soft, 0, 1) * np.clip(((e[2] + pad) - xx) / soft, 0, 1) * np.clip((yy - (e[1] - pad)) / soft, 0, 1) * np.clip(((e[3] + pad) - yy) / soft, 0, 1)
            # The glow further out only loses its cyan tint.
            g = (box(eye, 70, 20) * k)[..., None] * (np.minimum(v[..., 1], v[..., 2]) - v[..., 0] > 2)[..., None]
            v = v * (1 - g) + (v[..., [0]] * 0.85) * g
            X0, Y0, X1, Y1 = int(eye[0] - 30), int(eye[1] - 30), int(eye[2] + 30), int(eye[3] + 30)
            left, right = v[Y0:Y1, X0 - 4:X0].mean(1), v[Y0:Y1, X1:X1 + 4].mean(1)
            top, bot = v[Y0 - 4:Y0, X0:X1].mean(0), v[Y1:Y1 + 4, X0:X1].mean(0)
            wx = np.linspace(0, 1, X1 - X0)[None, :, None]
            wy = np.linspace(0, 1, Y1 - Y0)[:, None, None]
            fill = v.copy()
            fill[Y0:Y1, X0:X1] = 0.5 * (left[:, None, :] * (1 - wx) + right[:, None, :] * wx) + 0.5 * (top[None, :, :] * (1 - wy) + bot[None, :, :] * wy)
            # The box can reach past the visor on a turned head: the armor and rim keep their own pixels, and the paint stays visor-dark.
            fill = np.minimum(fill, 34)
            a = (box(eye, 28, 8) * k * ~(v[..., 0] - v[..., 2] > 22))[..., None]
            v = v * (1 - a) + fill * a
            px[y0:y1, x0:x1] = v
        # Chest screen: no box to track. Each pixel is judged by its own colour: red goes dark, orange armor is left alone.
        # (A tracked box drifted off the screen and blacked out armor, 2026-11-01.)
        x0, y0, x1, y1 = chest
        v = px[y0:y1, x0:x1].copy()
        ratio = np.maximum(v[..., 1], v[..., 2]) / np.maximum(v[..., 0], 1)
        a = blur(np.clip((0.64 - ratio) / 0.14, 0, 1) * (v[..., 0] > 40), 1)
        a = (a * k)[..., None]
        px[y0:y1, x0:x1] = v * (1 - a) + np.array([20, 12, 12], np.float32) * a
    enc.stdin.write(px.clip(0, 255).astype(np.uint8).tobytes())
    i += 1
enc.stdin.close()
enc.wait()
print("frames", i)
