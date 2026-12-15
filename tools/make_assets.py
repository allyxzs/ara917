#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 917 com PIL.
Cena: globo de mesa com termômetros; o GIF faz o mercúrio subir e descer."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
W, H = 820, 460
ANOMALIAS = [-0.15, -0.09, 0.06, 0.10, 0.08, 0.18, 0.31, 0.31, 0.31, 0.45]  # médias anuais reais da série fictícia


def fonte(tam):
    for caminho in ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
                    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(caminho, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def termometro(d, cx, nivel, rotulo):
    topo, base = 150, 350
    d.rounded_rectangle([cx - 13, topo, cx + 13, base], 12, fill="#eaf2f8", outline="#a9c6da", width=3)
    y = base - nivel
    d.rounded_rectangle([cx - 9, y, cx + 9, base], 8, fill="#c0392b")
    d.ellipse([cx - 26, base - 6, cx + 26, base + 46], fill="#c0392b", outline="#a9c6da", width=3)
    d.text((cx, base + 66), rotulo, font=fonte(15), fill="#eaf2f8", anchor="mm")


def cena(quadro=0):
    img = Image.new("RGB", (W, H), "#10222f")
    d = ImageDraw.Draw(img)
    d.text((W // 2, 38), "ARA 917 · Clima & Planeta", font=fonte(30), fill="#eaf2f8", anchor="mm")
    d.text((W // 2, 70), "série fictícia rotulada · base 2015–2019: 19,11 °C · não é previsão",
           font=fonte(16), fill="#a9c6da", anchor="mm")
    oscil = int(14 * math.sin(quadro / 11 * 2 * math.pi))
    termometro(d, 140, 108, "base 19,11 °C")
    termometro(d, 680, 126 + oscil, "recente 19,56 °C")
    # globo
    cx, cy, r = W // 2, 238, 128
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#2471a3", outline="#a9c6da", width=3)
    for (x, y, w, h) in [(cx - 86, cy - 78, 78, 62), (cx - 52, cy + 6, 46, 78),
                         (cx + 22, cy - 92, 70, 54), (cx + 34, cy - 8, 44, 56)]:
        d.ellipse([x, y, x + w, y + h], fill="#7fae5a")
    for k in (-0.66, -0.33, 0, 0.33, 0.66):
        d.arc([cx - r * (1 - abs(k)) - 4, cy - r, cx + r * (1 - abs(k)) + 4, cy + r],
              90, 270, fill="#ffffff")
        corda = r * (1 - k * k) ** 0.5
        d.line([cx - corda, cy + k * r, cx + corda, cy + k * r], fill="#5dade2", width=1)
    d.rectangle([cx - 8, cy + r, cx + 8, cy + r + 34], fill="#8a6b42")
    d.rounded_rectangle([cx - 84, cy + r + 32, cx + 84, cy + r + 48], 8, fill="#8a6b42")
    # fitas de anomalia
    for i, v in enumerate(ANOMALIAS):
        x = 258 + i * 31
        altura = 8 + abs(v) * 90
        cor = "#c0392b" if v >= 0 else "#5dade2"
        d.rectangle([x, int(448 - altura), x + 22, 448], fill=cor)
    return img


def main():
    assets = RAIZ / "assets"
    assets.mkdir(exist_ok=True)
    cena(3).save(assets / "print.png")
    quadros = [cena(q) for q in range(12)]
    quadros[0].save(assets / "demo.gif", save_all=True, append_images=quadros[1:],
                    duration=200, loop=0)
    print("assets gerados:", assets / "print.png", assets / "demo.gif")


if __name__ == "__main__":
    main()
