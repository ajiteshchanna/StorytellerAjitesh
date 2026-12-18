"""
Makes the downloadable portfolio PDF small without touching what is on the page.

The original (originals/portfolio/...original.pdf) carries photographs at up to 1,500 dpi
for pictures about an inch wide. Each such picture is resampled to 300 dpi and stored as a
high-quality JPEG. Text, vector artwork, fonts and the clickable links are left as they are.
Run:  python scripts/optimise-portfolio-pdf.py   (needs PyMuPDF and Pillow)
"""
import io
import os
import fitz
from PIL import Image

SRC = "originals/portfolio/ajitesh-channa-portfolio.original.pdf"
OUT = "public/assets/portfolio/ajitesh-channa-portfolio.pdf"
TARGET_DPI = 300
LEAVE_ALONE_BELOW = 330  # dpi

doc = fitz.open(SRC)
for page in doc:
    for image in page.get_images(full=True):
        xref, mask = image[0], image[1]
        if mask:  # pictures with transparency are small already
            continue
        info = doc.extract_image(xref)
        rect = page.get_image_rects(xref)[0]
        dpi = info["width"] / rect.width * 72
        if dpi <= LEAVE_ALONE_BELOW:
            continue
        scale = TARGET_DPI / dpi
        picture = Image.open(io.BytesIO(info["image"])).convert("RGB")
        picture = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)
        buffer = io.BytesIO()
        picture.save(buffer, "JPEG", quality=90, optimize=True, subsampling=0)
        page.replace_image(xref, stream=buffer.getvalue())

doc.save(OUT, garbage=3, deflate=True)
print(f"{os.path.getsize(SRC):,} -> {os.path.getsize(OUT):,} bytes")
