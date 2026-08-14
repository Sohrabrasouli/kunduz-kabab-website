#!/usr/bin/env python3
"""Build calm, silent hero films from Aman-approved Kunduz photography."""

from __future__ import annotations

import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

try:
    import imageio_ffmpeg
except ImportError as exc:  # pragma: no cover - operator guidance
    raise SystemExit(
        "imageio-ffmpeg is required. Install it in a temporary environment and "
        "set PYTHONPATH before running this script."
    ) from exc


ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT / "public" / "images" / "gallery"
HERO_SCENES = ROOT / "public" / "images" / "hero-scenes"
VIDEO_DIR = ROOT / "public" / "videos"
FPS = 30
SEGMENT_SECONDS = 3
FADE_SECONDS = 0.95


def finish_color(frame: Image.Image) -> Image.Image:
    frame = ImageEnhance.Color(frame).enhance(1.04)
    frame = ImageEnhance.Contrast(frame).enhance(1.035)
    return ImageEnhance.Brightness(frame).enhance(0.94)


def prepare_base(
    path: Path,
    size: tuple[int, int],
    centering: tuple[float, float],
    portrait_composite: bool,
) -> Image.Image:
    base_size = size
    with Image.open(path) as source:
        source = source.convert("RGB")
        background = ImageOps.fit(
            source,
            base_size,
            method=Image.Resampling.LANCZOS,
            centering=centering,
        )

        if not portrait_composite:
            return finish_color(background)

        background = background.filter(ImageFilter.GaussianBlur(radius=28))
        background = ImageEnhance.Brightness(background).enhance(0.72)
        foreground = ImageOps.contain(
            source,
            (round(base_size[0] * 0.94), round(base_size[1] * 0.72)),
            method=Image.Resampling.LANCZOS,
        )
        left = (base_size[0] - foreground.width) // 2
        top = (base_size[1] - foreground.height) // 2
        mask = Image.new("L", foreground.size, 0)
        mask_draw = ImageDraw.Draw(mask)
        feather = max(20, round(min(foreground.size) * 0.035))
        mask_draw.rounded_rectangle(
            (feather, feather, foreground.width - feather, foreground.height - feather),
            radius=feather,
            fill=255,
        )
        mask = mask.filter(ImageFilter.GaussianBlur(radius=feather))
        background.paste(foreground, (left, top), mask)
        return finish_color(background)


def smoothstep(position: float) -> float:
    return position * position * (3 - 2 * position)


def build_film(
    filename: str,
    poster_name: str,
    size: tuple[int, int],
    bitrate: str,
    sources: list[tuple[str, tuple[float, float]]],
    portrait_composite: bool = False,
) -> None:
    frames = [
        prepare_base(HERO_SCENES / name, size, centering, portrait_composite)
        for name, centering in sources
    ]
    output = VIDEO_DIR / filename
    poster = GALLERY / poster_name
    frames[0].save(
        poster,
        "JPEG",
        quality=90,
        optimize=True,
        progressive=True,
    )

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
            following_index = (index + 1) % len(frames)
            following = frames[following_index]
            for frame_index in range(segment_frames):
                rendered = current
                if frame_index < segment_frames - fade_frames:
                    pass
                else:
                    blend_position = frame_index - (segment_frames - fade_frames)
                    blend = smoothstep((blend_position + 1) / fade_frames)
                    rendered = Image.blend(rendered, following, blend)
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
            ("01-kunduz-table.jpg", (0.50, 0.50)),
            ("02-kunduz-combo.jpg", (0.50, 0.52)),
            ("03-muling-pallau.jpg", (0.50, 0.55)),
            ("04-bolani.jpg", (0.50, 0.50)),
            ("05-tikka-kabob.jpg", (0.50, 0.50)),
            ("06-manto.jpg", (0.50, 0.50)),
        ],
    )

    build_film(
        "kunduz-table-film-mobile.mp4",
        "hero-table-film-mobile.jpg",
        (1080, 1350),
        "1550k",
        [
            ("01-kunduz-table.jpg", (0.52, 0.50)),
            ("02-kunduz-combo.jpg", (0.50, 0.52)),
            ("03-muling-pallau.jpg", (0.50, 0.52)),
            ("04-bolani.jpg", (0.50, 0.50)),
            ("05-tikka-kabob.jpg", (0.50, 0.50)),
            ("06-manto.jpg", (0.50, 0.50)),
        ],
        portrait_composite=True,
    )


if __name__ == "__main__":
    main()
