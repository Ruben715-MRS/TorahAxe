"""Build the dark-only variant of the existing OFL TorahAxe Acher font.

Run from any directory: python scripts/siddur_dark_font.py (fonttools + brotli).
"""
from pathlib import Path
from fontTools.colorLib.builder import buildCPAL
from fontTools.ttLib import TTFont

directory = Path(__file__).resolve().parents[1] / "assets" / "fonts" / "torah"
font = TTFont(directory / "torahaxe-acher-regular.woff2", recalcTimestamp=False)
# Match the selected tab underline (#D4A017), at 50% opacity.
# The vowel ink remains the page text color (COLR foreground layer).
font["CPAL"] = buildCPAL([[(212 / 255, 160 / 255, 23 / 255, 0.50)]])

for record in font["name"].names:
    labels = {
        1: "TorahAxe Acher Dark", 3: "TorahAxeAcherDark-Regular",
        4: "TorahAxe Acher Dark Regular", 6: "TorahAxeAcherDark-Regular",
        16: "TorahAxe Acher Dark",
    }
    if record.nameID in labels:
        record.string = labels[record.nameID]
font.save(directory / "torahaxe-acher-dark-regular.woff2")
