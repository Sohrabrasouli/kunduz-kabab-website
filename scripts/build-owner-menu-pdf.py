#!/usr/bin/env python3
"""Build the owner-review printed-menu proof from the locked website menu."""

from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path

from PIL import Image
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import Color, HexColor, white
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader


ROOT = Path(__file__).resolve().parent.parent
MENU_JSON = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "build/menu-owner-review.json"
OUTPUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "output/pdf/Kunduz-Kabab-owner-review-menu.pdf"
REVIEW_URL = "https://sohrabrasouli.github.io/kunduz-kabab-website/?owner-review=1#menu"

W, H = letter
PAPER = HexColor("#FFF9EF")
INK = HexColor("#19130F")
MUTED = HexColor("#6D6258")
RED = HexColor("#A31D18")
GOLD = HexColor("#B89457")
NOTE = HexColor("#FFF0CC")
NOTE_BORDER = HexColor("#D8AF56")
COAL = HexColor("#100D0A")


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("Georgia", "/System/Library/Fonts/Supplemental/Georgia.ttf"))
    pdfmetrics.registerFont(TTFont("Georgia-Bold", "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"))
    pdfmetrics.registerFont(TTFont("Arial", "/System/Library/Fonts/Supplemental/Arial.ttf"))
    pdfmetrics.registerFont(TTFont("Arial-Bold", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"))


def wrap(text: str, font: str, size: float, max_width: float) -> list[str]:
    words = (text or "").replace("–", "-").split()
    if not words:
        return []
    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        candidate = f"{current} {word}"
        if pdfmetrics.stringWidth(candidate, font, size) <= max_width:
            current = candidate
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def draw_cover_image(c: canvas.Canvas, image_path: Path, x: float, y: float, width: float, height: float, mode: str = "cover") -> None:
    with Image.open(image_path) as image:
        iw, ih = image.size
    scale = max(width / iw, height / ih) if mode == "cover" else min(width / iw, height / ih)
    dw, dh = iw * scale, ih * scale
    c.drawImage(ImageReader(str(image_path)), x + (width - dw) / 2, y + (height - dh) / 2, dw, dh, mask="auto")


def draw_qr(c: canvas.Canvas, x: float, y: float, size: float) -> None:
    widget = qr.QrCodeWidget(REVIEW_URL)
    bounds = widget.getBounds()
    width = bounds[2] - bounds[0]
    height = bounds[3] - bounds[1]
    drawing = Drawing(size, size, transform=[size / width, 0, 0, size / height, 0, 0])
    drawing.add(widget)
    renderPDF.draw(drawing, c, x, y)


def draw_footer(c: canvas.Canvas, page_number: int) -> None:
    c.setStrokeColor(HexColor("#DDCDBB"))
    c.line(34, 31, W - 34, 31)
    c.setFont("Arial-Bold", 6.2)
    c.setFillColor(RED)
    c.drawString(34, 18, "OWNER REVIEW PROOF - NOT FOR CUSTOMER DISTRIBUTION")
    c.setFillColor(MUTED)
    c.drawRightString(W - 34, 18, f"KUNDUZ KABAB  /  {page_number}")


def new_page(c: canvas.Canvas, page_number: int, title: str, subtitle: str, image: Path | None = None) -> float:
    c.setFillColor(PAPER)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(RED)
    c.rect(0, H - 10, W, 10, fill=1, stroke=0)
    c.setFont("Arial-Bold", 6.8)
    c.setFillColor(GOLD)
    c.drawString(34, H - 32, "KUNDUZ KABAB  /  CONCORD, CALIFORNIA")
    c.setFont("Georgia-Bold", 25)
    c.setFillColor(INK)
    c.drawString(34, H - 62, title)
    c.setFont("Arial", 8.2)
    c.setFillColor(MUTED)
    c.drawString(34, H - 78, subtitle)
    top = H - 96
    if image:
        c.setFillColor(COAL)
        c.roundRect(34, top - 128, W - 68, 128, 12, fill=1, stroke=0)
        draw_cover_image(c, image, 34, top - 128, W - 68, 128, mode="contain")
        c.setFillColor(Color(0, 0, 0, alpha=0.58))
        c.roundRect(42, top - 119, 150, 20, 10, fill=1, stroke=0)
        c.setFont("Arial-Bold", 6.2)
        c.setFillColor(white)
        c.drawString(52, top - 112, "PHOTOGRAPHY BY LATIF GALERIE")
        top -= 144
    draw_footer(c, page_number)
    return top


def item_height(item: dict, width: float) -> float:
    desc_lines = wrap(item.get("description", ""), "Arial", 7.4, width - 34)
    note_lines = wrap(item.get("ownerReviewNote", ""), "Arial", 6.5, width - 45)
    tags = item.get("tags", [])
    return 34 + max(0, len(desc_lines) - 1) * 9 + (11 if tags else 0) + (17 + len(note_lines) * 8 if note_lines else 0)


def draw_item(c: canvas.Canvas, item: dict, number: int, x: float, y: float, width: float) -> float:
    height = item_height(item, width)
    c.setStrokeColor(HexColor("#E2D6C7"))
    c.line(x, y, x + width, y)
    c.setFillColor(RED)
    c.circle(x + 10, y - 16, 9, fill=1, stroke=0)
    c.setFont("Arial-Bold", 6.2)
    c.setFillColor(white)
    c.drawCentredString(x + 10, y - 18.2, str(number))
    c.setFont("Georgia-Bold", 10.2)
    c.setFillColor(INK)
    c.drawString(x + 26, y - 13, item["name"])
    c.setFont("Arial-Bold", 8.2)
    c.setFillColor(RED)
    c.drawRightString(x + width, y - 13, item["price"])

    cursor = y - 25
    desc_lines = wrap(item.get("description", ""), "Arial", 7.4, width - 34)
    c.setFont("Arial", 7.4)
    c.setFillColor(MUTED)
    for line in desc_lines:
        c.drawString(x + 26, cursor, line)
        cursor -= 9

    tags = item.get("tags", [])
    if tags:
        c.setFont("Arial-Bold", 5.7)
        c.setFillColor(GOLD)
        c.drawString(x + 26, cursor - 1, "  /  ".join(tag.upper() for tag in tags))
        cursor -= 11

    note = item.get("ownerReviewNote")
    if note:
        note_lines = wrap(note, "Arial", 6.5, width - 45)
        note_height = 13 + len(note_lines) * 8
        c.setFillColor(NOTE)
        c.setStrokeColor(NOTE_BORDER)
        c.roundRect(x + 26, cursor - note_height + 2, width - 26, note_height, 5, fill=1, stroke=1)
        c.setFont("Arial-Bold", 5.8)
        c.setFillColor(HexColor("#8E4E12"))
        c.drawString(x + 32, cursor - 7, "CONFIRM WITH AMON")
        c.setFont("Arial", 6.5)
        c.setFillColor(HexColor("#5C3D21"))
        line_y = cursor - 16
        for line in note_lines:
            c.drawString(x + 32, line_y, line)
            line_y -= 8

    return y - height


def draw_items_page(c: canvas.Canvas, page_number: int, title: str, subtitle: str, image: Path, items: list[dict], start_number: int) -> int:
    top = new_page(c, page_number, title, subtitle, image)
    column_gap = 22
    column_width = (W - 68 - column_gap) / 2
    columns = [34, 34 + column_width + column_gap]
    split = math.ceil(len(items) / 2)
    for column_index, column_items in enumerate((items[:split], items[split:])):
        y = top
        for offset, item in enumerate(column_items):
            y = draw_item(c, item, start_number + (0 if column_index == 0 else split) + offset, columns[column_index], y, column_width)
            if y < 42:
                raise RuntimeError(f"Menu overflow on {title}: {item['name']}")
    c.showPage()
    return start_number + len(items)


def build() -> None:
    register_fonts()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    menu_sections = json.loads(MENU_JSON.read_text(encoding="utf-8"))
    sections = {section["id"]: section for section in menu_sections}
    gallery = ROOT / "public/images/gallery"
    logo = ROOT / "public/favicon.png"

    c = canvas.Canvas(str(OUTPUT), pagesize=letter, pageCompression=1)
    c.setTitle("Kunduz Kabab owner-review printed menu")
    c.setAuthor("Kunduz Kabab")

    # Cover
    c.setFillColor(COAL)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    draw_cover_image(c, gallery / "zfc-0202.jpg", 0, 0, W, H, mode="cover")
    c.setFillColor(Color(0, 0, 0, alpha=0.62))
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.drawImage(ImageReader(str(logo)), 46, H - 112, 58, 58, mask="auto")
    c.setFillColor(white)
    c.setFont("Georgia-Bold", 43)
    c.drawString(44, 310, "Kunduz Kabab")
    c.setFont("Arial-Bold", 9.2)
    c.setFillColor(HexColor("#E3BE83"))
    c.drawString(46, 286, "AFGHAN RESTAURANT  /  CONCORD, CALIFORNIA")
    c.setFont("Arial", 10.5)
    c.setFillColor(white)
    c.drawString(46, 257, "Printed-menu design and direct-order review proof")
    c.setFont("Arial-Bold", 7)
    c.setFillColor(HexColor("#FFD78D"))
    c.drawString(46, 72, "OWNER REVIEW  /  AUGUST 12, 2026  /  57 DISHES")
    c.setFont("Arial", 7)
    c.setFillColor(HexColor("#E3D9CE"))
    c.drawString(46, 56, "All photography shown in this proof is from the approved Latif Galerie collection.")
    c.showPage()

    # Decision page
    top = new_page(c, 2, "What is finished — and what needs Amon", "The menu design is complete. Yellow notes mark facts that must not be guessed.")
    left = [
        "All 57 supplied dishes and prices are included.",
        "Website menu, search, dish selection, cart and pickup form are built.",
        "Only approved Latif Galerie photography is used.",
        "Ambiguous dishes are blocked from one-tap ordering.",
        "Clover connection, payment and printer hooks are prepared but locked.",
    ]
    right = [
        "Resolve the ten yellow menu notes.",
        "Name the exact dishes in selected Latif photographs.",
        "Provide original-resolution Latif downloads for final print.",
        "Authorize Clover and confirm pickup, tax and printer routing.",
        "Choose the final domain so the review QR can be replaced.",
    ]
    for heading, entries, x in (("READY NOW", left, 34), ("MEETING CLOSEOUT", right, 316)):
        c.setFont("Arial-Bold", 7)
        c.setFillColor(RED if heading == "READY NOW" else HexColor("#8E4E12"))
        c.drawString(x, top - 10, heading)
        y = top - 36
        for index, entry in enumerate(entries, 1):
            c.setFillColor(RED if heading == "READY NOW" else GOLD)
            c.circle(x + 9, y + 2, 9, fill=1, stroke=0)
            c.setFont("Arial-Bold", 6)
            c.setFillColor(white)
            c.drawCentredString(x + 9, y, str(index))
            lines = wrap(entry, "Arial", 8, 235)
            c.setFont("Arial", 8)
            c.setFillColor(INK)
            line_y = y + 5
            for line in lines:
                c.drawString(x + 25, line_y, line)
                line_y -= 11
            y -= max(48, 18 + len(lines) * 11)
    c.setFillColor(NOTE)
    c.setStrokeColor(NOTE_BORDER)
    c.roundRect(34, 92, W - 68, 105, 10, fill=1, stroke=1)
    c.setFont("Georgia-Bold", 13)
    c.setFillColor(INK)
    c.drawString(50, 172, "Temporary owner-review QR")
    c.setFont("Arial", 7.4)
    c.setFillColor(MUTED)
    for i, line in enumerate(wrap("Scan to test the interactive menu, add dishes to the cart and see the same confirmation notes. Replace this QR with the final domain after Clover activation.", "Arial", 7.4, 360)):
        c.drawString(50, 153 - i * 10, line)
    draw_qr(c, W - 130, 102, 78)
    c.showPage()

    page_number = 3
    item_number = 1
    page_specs = [
        ("Appetizers", "Stuffed bread, dumplings, yogurt and naan.", "zfc-0076.jpg", sections["appetizers"]["items"]),
        ("Vegetables, soups & salads", "Vegetable dishes, warm soups, salads and beans.", "zfc-0139.jpg", sections["vegetables-soups-salads"]["items"]),
        ("Kabob specialties  /  1", sections["kabobs"]["note"], "zfc-0196.jpg", sections["kabobs"]["items"][:8]),
        ("Kabob specialties  /  2", sections["kabobs"]["note"], "zfc-0202.jpg", sections["kabobs"]["items"][8:]),
        ("Rice specialties", sections["rice"]["note"], "zfc-0237.jpg", sections["rice"]["items"]),
        ("Burgers & wraps", "Burgers, tandoori-bread wraps, wings and fries.", "zfc-0074.jpg", sections["burgers-wraps"]["items"]),
        ("Dessert & drinks", "Afghan sweets, tea, yogurt drink and fresh juices.", "zfc-0076.jpg", sections["dessert"]["items"] + sections["drinks"]["items"]),
    ]
    for title, subtitle, image_name, items in page_specs:
        item_number = draw_items_page(c, page_number, title, subtitle, gallery / image_name, items, item_number)
        page_number += 1

    if item_number != 58:
        raise RuntimeError(f"Expected 57 menu items, rendered {item_number - 1}")

    c.save()
    print(OUTPUT)


if __name__ == "__main__":
    build()
