#!/usr/bin/env python3
"""Build calm, silent hero films from approved Kunduz food photography."""

from __future__ import annotations

import os
import subprocess
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

try:
    import imageio_ffmpeg
except ImportError as exc:  # pragma: no cover - operator guidance
    raise SystemExit(
        "imageio-ffmpeg is required. Install it in a temporary environment and "
        "set PYTHONPATH before running this script."
    ) from exc


ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT / "public" / "images" / "gallery"
VIDEO_DIR = ROOT / "public" / "videos"
FPS = 24
SEGMENT_SECONDS = 3
FADE_SECONDS = 0.9


def prepare_frame(path: Path, size: tuple[int, int], centering: tuple[float, float]) -> Image.Image:
    with Image.open(path) as source:
        frame = ImageOps.fit(
            source.convert("RGB"),
            size,
            method=Image.Resampling.LANCZOS,
            centering=centering,
        )
    frame = ImageEnhance.Color(frame).enhance(1.05)
    frame = ImageEnhance.Contrast(frame).enhance(1.04)
    return ImageEnhance.Brightness(frame).enhance(0.92)


def build_film(
    filename: str,
    poster_name: str,
    size: tuple[int, int],
    bitrate: str,
    sources: list[tuple[str, tuple[float, float]]],
) -> None:
    frames = [prepare_frame(GALLERY / name, size, centering) for name, centering in sources]
    output = VIDEO_DIR / filename
    poster = GALLERY / poster_name
    frames[0].save(poster, "JPEG", quality=88, optimize=True, progressive=True)

    command = [
        imageio_ffmpeg.get_ffmpeg_exe(),
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{size[0]}x{size[1]}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-tune",
        "stillimage",
        "-b:v",
        bitrate,
        "-maxrate",
        bitrate,
        "-bufsize",
        "6M",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(output),
    ]

    segment_frames = FPS * SEGMENT_SECONDS
    fade_frames = int(FPS * FADE_SECONDS)
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    assert process.stdin is not None

    try:
        for index, current in enumerate(frames):
            following = frames[(index + 1) % len(frames)]
            for frame_index in range(segment_frames):
                if frame_index < segment_frames - fade_frames:
                    rendered = current
                else:
                    blend_position = frame_index - (segment_frames - fade_frames)
                    blend = (blend_position + 1) / fade_frames
                    rendered = Image.blend(current, following, blend)
                process.stdin.write(rendered.tobytes())
    finally:
        process.stdin.close()

    if process.wait() != 0:
        raise SystemExit(f"Film encoding failed for {output}")


def main() -> None:
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)

    build_film(
        "kunduz-table-film-desktop.mp4",
        "hero-table-film-desktop.jpg",
        (1920, 1080),
        "2600k",
        [
            ("zfc-0202.jpg", (0.50, 0.50)),
            ("cover.jpg", (0.50, 0.43)),
            ("zfc-0076.jpg", (0.50, 0.52)),
            ("zfc-0237.jpg", (0.50, 0.48)),
            ("zfc-0222.jpg", (0.50, 0.46)),
            ("zfc-0196.jpg", (0.50, 0.50)),
        ],
    )

    build_film(
        "kunduz-table-film-mobile.mp4",
        "hero-table-film-mobile.jpg",
        (1080, 1350),
        "1550k",
        [
            ("zfc-0202.jpg", (0.56, 0.50)),
            ("cover.jpg", (0.50, 0.40)),
            ("zfc-0076.jpg", (0.55, 0.52)),
            ("zfc-0237.jpg", (0.50, 0.45)),
            ("zfc-0222.jpg", (0.50, 0.43)),
            ("zfc-0196.jpg", (0.50, 0.50)),
        ],
    )


if __name__ == "__main__":
    main()
