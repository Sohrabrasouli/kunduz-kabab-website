#!/usr/bin/env python3
"""Place the approved visual target and current desktop build side by side."""

from pathlib import Path

from PIL import Image
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent.parent
REFERENCE = Path("/Users/froghsediqi/.codex/generated_images/019ff3b9-b4e6-7290-afd4-9eb5a6101128/exec-741c92ea-c2f5-40d4-a912-3a16dda59100.png")
IMPLEMENTATION = ROOT / "output/owner-review-2026-08-12/06-desktop-hero.png"
OUTPUT = ROOT / "output/owner-review-2026-08-12/design-qa-comparison.pdf"


def draw_contain(c, path, x, y, width, height):
    with Image.open(path) as image:
        iw, ih = image.size
    scale = min(width / iw, height / ih)
    dw, dh = iw * scale, ih * scale
    c.drawImage(ImageReader(str(path)), x + (width - dw) / 2, y + (height - dh) / 2, dw, dh, mask="auto")


OUTPUT.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(OUTPUT), pagesize=(1600, 700), pageCompression=1)
c.setFillColor(HexColor("#0D0B09"))
c.rect(0, 0, 1600, 700, fill=1, stroke=0)
c.setFillColor(white)
c.setFont("Helvetica-Bold", 18)
c.drawString(30, 666, "Approved visual target")
c.drawString(815, 666, "Current implementation")
c.setFillColor(HexColor("#2A211A"))
c.roundRect(30, 35, 755, 610, 16, fill=1, stroke=0)
c.roundRect(815, 35, 755, 610, 16, fill=1, stroke=0)
draw_contain(c, REFERENCE, 42, 47, 731, 586)
draw_contain(c, IMPLEMENTATION, 827, 47, 731, 586)
c.save()
print(OUTPUT)
