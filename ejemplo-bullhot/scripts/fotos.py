"""
Procesa las fotos de FotosMenu/ (los PNG originales no se tocan).

  _1  (platillo armado)   -> public/fotos/<slug>/1-<ancho>.avif|webp  + placeholder borroso
  _2  (vista explotada)   -> public/fotos/<slug>/2-<tam>-<n>.avif|webp  (un archivo por bloque)
                             public/fotos/<slug>/capas.json  (geometría para animar y etiquetar)
  manifiesto              -> src/generated/fotos.json
  revisión a ojo          -> .revision-capas/<Nombre>.png  (armado / original / separado)

Los bloques de la _2 se cortan SOLO por donde hay hueco transparente entre ingredientes.
Si dos ingredientes se tocan o se enciman más de MAX_CRUCE píxeles opacos, se quedan
juntos en un mismo bloque (se animan juntos). Ajustes por foto en scripts/capas-ajustes.json:
  maxCruce: N        píxeles opacos que puede cruzar un corte en esa foto
  quitar: [y, ...]   no cortar cerca de esas filas (de la foto original)
  unir: [[2, 3]]     juntar bloques que son la misma capa (números de bloque sin "unir")

Uso:  python scripts/fotos.py            (todas)
      python scripts/fotos.py Kilahuea   (solo esa)
Requiere: Pillow >= 11.3 (AVIF), numpy, scipy.
"""
from __future__ import annotations

import base64
import io
import json
import re
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "FotosMenu"
OUT = ROOT / "public" / "fotos"
GEN = ROOT / "src" / "generated" / "fotos.json"
REV = ROOT / ".revision-capas"
AJUSTES = ROOT / "scripts" / "capas-ajustes.json"

ANCHOS_1 = [360, 560, 800, 1120, 1440]
ALTO_2 = {"sm": 820, "lg": 1400}
AVIF_Q, WEBP_Q = 58, 82
MAX_CRUCE = 20          # píxeles opacos que una costura puede cruzar (toques mínimos)
UMBRAL = 0.06           # alfa mínima que cuenta como "algo"
BUCKETS = 60            # resolución de los perfiles de borde (para colocar etiquetas)


def slug(nombre: str) -> str:
    partes = re.findall(r"[A-Z][a-z]*|[a-z]+|\d+", nombre)
    return "-".join(p.lower() for p in partes)


def limpiar(im: Image.Image) -> np.ndarray:
    """RGBA con RGB en cero donde alfa = 0 (comprime mucho mejor; no cambia lo visible)."""
    a = np.array(im.convert("RGBA"))
    a[a[:, :, 3] == 0, :3] = 0
    return a


def recorte(a: np.ndarray, pad_frac=0.015) -> tuple[int, int, int, int]:
    ys, xs = np.where(a[:, :, 3] > 8)
    h, w = a.shape[:2]
    pad = int(max(h, w) * pad_frac)
    return (max(0, xs.min() - pad), max(0, ys.min() - pad), min(w, xs.max() + 1 + pad), min(h, ys.max() + 1 + pad))


def guardar(img: Image.Image, base: Path) -> dict:
    base.parent.mkdir(parents=True, exist_ok=True)
    img.save(base.with_suffix(".avif"), quality=AVIF_Q, speed=4)
    img.save(base.with_suffix(".webp"), quality=WEBP_Q, method=6)
    return {
        "avif": "/" + base.with_suffix(".avif").relative_to(ROOT / "public").as_posix(),
        "webp": "/" + base.with_suffix(".webp").relative_to(ROOT / "public").as_posix(),
        "bytes": base.with_suffix(".avif").stat().st_size,
    }


def lqip(img: Image.Image) -> str:
    peq = img.copy()
    peq.thumbnail((28, 28), Image.LANCZOS)
    buf = io.BytesIO()
    peq.save(buf, "WEBP", quality=50)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


# ---------------------------------------------------------------- _1
def procesar_1(nombre: str) -> dict:
    a = limpiar(Image.open(SRC / f"{nombre}_1.png"))
    x0, y0, x1, y1 = recorte(a)
    img = Image.fromarray(a[y0:y1, x0:x1])
    w, h = img.size
    anchos = [x for x in ANCHOS_1 if x < w] + [min(w, ANCHOS_1[-1])]
    anchos = sorted(set(anchos))
    variantes = []
    for ancho in anchos:
        alto = round(h * ancho / w)
        v = img.resize((ancho, alto), Image.LANCZOS) if ancho != w else img
        variantes.append({"w": ancho, **guardar(v, OUT / slug(nombre) / f"1-{ancho}")})
    return {"w": w, "h": h, "variantes": variantes, "lqip": lqip(img)}


# ---------------------------------------------------------------- _2: costuras
def _dp(C: np.ndarray, paso=0.004):
    h, w = C.shape
    acc = np.empty((h, w))
    acc[:, 0] = C[:, 0]
    back = np.zeros((h, w), dtype=np.int8)
    for x in range(1, w):
        prev = acc[:, x - 1]
        up = np.full(h, np.inf); up[1:] = prev[:-1] + paso
        dn = np.full(h, np.inf); dn[:-1] = prev[1:] + paso
        stack = np.stack([up, prev, dn])
        k = np.argmin(stack, 0)
        acc[:, x] = stack[k, np.arange(h)] + C[:, x]
        back[:, x] = k - 1
    return acc, back


def _trazar(back, y, x_fin):
    camino = {}
    for x in range(x_fin, -1, -1):
        camino[x] = y
        y = y + int(back[y, x])
    return camino


def costuras(alfa: np.ndarray, max_cruce: int, quitar: list[int]) -> list[np.ndarray]:
    """Una costura por cada hueco que se ve en columnas centrales; se queda con las baratas."""
    h, w = alfa.shape
    C = np.where(alfa > UMBRAL, alfa, 0.0) + 0.0005
    accL, backL = _dp(C)
    accR, backR = _dp(C[:, ::-1])
    hay = alfa > UMBRAL
    ys, xs = np.where(hay)
    top, bot, xa, xb = ys.min(), ys.max(), xs.min(), xs.max()
    total = hay.sum()
    cands = []
    for frac in (0.3, 0.38, 0.46, 0.54, 0.62, 0.7):
        xc = int(xa + (xb - xa) * frac)
        col = hay[:, xc]
        y = top
        while y < bot:
            if not col[y]:
                s = y
                while y < bot and not col[y]:
                    y += 1
                if y - s >= 2:
                    filas = np.arange(s, y)
                    costo = accL[filas, xc] + accR[filas, w - 1 - xc] - C[filas, xc]
                    yy = int(filas[np.argmin(costo)])
                    p = np.zeros(w, dtype=np.int32)
                    for x, v in _trazar(backL, yy, xc).items():
                        p[x] = v
                    for xr, v in _trazar(backR, yy, w - 1 - xc).items():
                        p[w - 1 - xr] = v
                    cruce = int((alfa[p, np.arange(w)] > 0.35).sum())
                    arriba = hay[: int(np.median(p))].sum()
                    if cruce <= max_cruce and 0.015 * total < arriba < 0.985 * total:
                        cands.append((cruce, p))
            y += 1
    elegidas: list[np.ndarray] = []
    for cruce, p in sorted(cands, key=lambda c: c[0]):
        med = int(np.median(p))
        if any(abs(med - q) < 12 for q in quitar):
            continue
        if any(np.median(np.abs(p - q)) < 6 for q in elegidas):
            continue
        elegidas.append(p)
    elegidas.sort(key=lambda p: float(np.median(p)))
    for i in range(1, len(elegidas)):
        elegidas[i] = np.maximum(elegidas[i], elegidas[i - 1])
    return elegidas


def particion(alfa: np.ndarray, seams: list[np.ndarray]) -> np.ndarray:
    """Etiqueta por pixel: 0 vacío, 1..n bloque (de arriba hacia abajo)."""
    h, w = alfa.shape
    yy = np.arange(h)[:, None]
    lab = np.ones((h, w), dtype=np.int32)
    for p in seams:
        lab += (yy > p[None, :]).astype(np.int32)
    lab[alfa <= 0] = 0
    # bloques diminutos (migajas sueltas) se unen al vecino más grande
    n = lab.max()
    areas = ndimage.sum(alfa > UMBRAL, lab, range(1, n + 1))
    total = areas.sum()
    for i in range(1, n + 1):
        if areas[i - 1] < 0.012 * total:
            vecinos = [j for j in (i - 1, i + 1) if 1 <= j <= n]
            if vecinos:
                lab[lab == i] = max(vecinos, key=lambda j: areas[j - 1])
    # renumerar 1..m
    usados = [v for v in np.unique(lab) if v > 0]
    remap = np.zeros(lab.max() + 1, dtype=np.int32)
    for k, v in enumerate(usados, start=1):
        remap[v] = k
    return remap[lab]


def procesar_2(nombre: str, ajustes: dict) -> dict:
    a = limpiar(Image.open(SRC / f"{nombre}_2.png"))
    x0, y0, x1, y1 = recorte(a)
    a = a[y0:y1, x0:x1]
    H, W = a.shape[:2]
    alfa = a[:, :, 3].astype(np.float64) / 255.0
    aj = ajustes.get(nombre, {})
    seams = costuras(alfa, aj.get("maxCruce", MAX_CRUCE), [q - y0 for q in aj.get("quitar", [])])
    lab = particion(alfa, seams)
    # "unir": [[2, 3]] junta bloques que son la misma capa (en capas inclinadas un corte
    # puede colarse entre dos grupos del mismo ingrediente). Números de bloque sin "unir".
    if aj.get("unir"):
        for grupo in aj["unir"]:
            for b in grupo:
                lab[lab == b] = min(grupo)
        usados = [v for v in np.unique(lab) if v > 0]
        remap = np.zeros(lab.max() + 1, dtype=np.int32)
        for k, v in enumerate(usados, start=1):
            remap[v] = k
        lab = remap[lab]
    n = int(lab.max())
    solido = alfa > 0.5
    bloques = []
    for i in range(1, n + 1):
        m = lab == i
        ys, xs = np.where(m)
        bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        recorte_rgba = a[by0:by1, bx0:bx1].copy()
        recorte_rgba[~m[by0:by1, bx0:bx1]] = 0
        img = Image.fromarray(recorte_rgba)
        srcs = {}
        for tam, alto_stage in ALTO_2.items():
            esc = min(1.0, alto_stage / H)
            bw, bh = max(1, round(img.width * esc)), max(1, round(img.height * esc))
            v = img.resize((bw, bh), Image.LANCZOS) if esc < 1 else img
            srcs[tam] = {"w": bw, "h": bh, **guardar(v, OUT / slug(nombre) / f"2-{tam}-{i}")}
        # perfiles de borde por franja de altura (normalizados al escenario)
        der, izq = [], []
        ms = m & solido
        for b in range(BUCKETS):
            r0, r1 = int(b * H / BUCKETS), int((b + 1) * H / BUCKETS)
            cols = np.where(ms[r0:r1].any(0))[0]
            der.append(round(float(cols.max() + 1) / W, 4) if cols.size else None)
            izq.append(round(float(cols.min()) / W, 4) if cols.size else None)
        bloques.append({
            "x": round(bx0 / W, 5), "y": round(by0 / H, 5),
            "w": round((bx1 - bx0) / W, 5), "h": round((by1 - by0) / H, 5),
            "src": srcs, "bordes": {"der": der, "izq": izq},
            "_mask": ms,
        })
    # cuánto puede subir cada bloque hasta tocar al de arriba (para la pose "armada")
    huecos = []
    for k in range(n - 1):
        arriba, abajo = bloques[k]["_mask"], bloques[k + 1]["_mask"]
        cols = np.where(arriba.any(0) & abajo.any(0))[0]
        if cols.size:
            fondo = (H - 1) - np.argmax(arriba[::-1, cols], 0)
            techo = np.argmax(abajo[:, cols], 0)
            gap = float(np.min(techo - fondo))
        else:
            gap = (bloques[k + 1]["y"] - (bloques[k]["y"] + bloques[k]["h"])) * H
        huecos.append(max(0.0, gap))
    acumulado = np.concatenate([[0.0], np.cumsum(huecos)]) * 0.94
    centro = acumulado.mean()
    for k, b in enumerate(bloques):
        b["armado"] = round(float(-(acumulado[k] - centro)) / H, 5)
    revisar(nombre, a, bloques, lab)
    for b in bloques:
        del b["_mask"]
    datos = {"w": int(W), "h": int(H), "origen": {"x": int(x0), "y": int(y0)}, "bloques": bloques}
    (OUT / slug(nombre) / "capas.json").write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    return {"w": W, "h": H, "bloques": n, "capas": f"/fotos/{slug(nombre)}/capas.json",
            "bytes": sum(b["src"]["sm"]["bytes"] for b in bloques)}


def revisar(nombre: str, a: np.ndarray, bloques: list[dict], lab: np.ndarray):
    """Hoja para revisar a ojo: armado | original con cortes | separado de más."""
    REV.mkdir(exist_ok=True)
    H, W = a.shape[:2]
    extra = 0.06 * H
    lienzo_h = int(H + extra * (len(bloques) - 1) + 40)
    hoja = Image.new("RGBA", (W * 3 + 80, lienzo_h), (18, 16, 14, 255))
    base = Image.fromarray(a)
    # 1) pose armada
    for b in bloques:
        x, y = int(b["x"] * W), int((b["y"] + b["armado"]) * H) + int(extra * (len(bloques) - 1) / 2)
        crop = Image.fromarray(np.where(b["_mask"][..., None], a, 0).astype(np.uint8)).crop(
            (int(b["x"] * W), int(b["y"] * H), int((b["x"] + b["w"]) * W), int((b["y"] + b["h"]) * H)))
        hoja.alpha_composite(crop, (x, max(0, y)))
    # 2) original con los cortes marcados
    o = base.copy()
    d = ImageDraw.Draw(o)
    bordes = (lab != np.roll(lab, 1, 0)) & (lab > 0) & (np.roll(lab, 1, 0) > 0)
    ys, xs = np.where(bordes)
    for y, x in zip(ys[::2], xs[::2]):
        d.point((x, y), fill=(0, 255, 255, 255))
    hoja.alpha_composite(o, (W + 40, int(extra * (len(bloques) - 1) / 2)))
    # 3) separado de más (cómo se ve al abrir y hacer scroll)
    for k, b in enumerate(bloques):
        crop = Image.fromarray(np.where(b["_mask"][..., None], a, 0).astype(np.uint8)).crop(
            (int(b["x"] * W), int(b["y"] * H), int((b["x"] + b["w"]) * W), int((b["y"] + b["h"]) * H)))
        hoja.alpha_composite(crop, (2 * W + 80 + int(b["x"] * W), int(b["y"] * H + k * extra)))
    hoja.convert("RGB").resize((int(hoja.width * 0.4), int(hoja.height * 0.4)), Image.LANCZOS).save(REV / f"{nombre}.png")


def main():
    ajustes = json.loads(AJUSTES.read_text(encoding="utf-8")) if AJUSTES.exists() else {}
    nombres = sorted({p.stem[:-2] for p in SRC.glob("*_1.png")} & {p.stem[:-2] for p in SRC.glob("*_2.png")})
    solo = set(sys.argv[1:])
    manifiesto = json.loads(GEN.read_text(encoding="utf-8")) if GEN.exists() else {}
    for nombre in nombres:
        if solo and nombre not in solo:
            continue
        print(f"· {nombre}", flush=True)
        shutil.rmtree(OUT / slug(nombre), ignore_errors=True)  # sin archivos viejos de otra corrida
        manifiesto[nombre] = {"slug": slug(nombre), "armada": procesar_1(nombre), "explotada": procesar_2(nombre, ajustes)}
        e = manifiesto[nombre]["explotada"]
        print(f"   {e['bloques']} bloques · _2 sm {e['bytes'] // 1024} KB", flush=True)
    GEN.parent.mkdir(parents=True, exist_ok=True)
    GEN.write_text(json.dumps(dict(sorted(manifiesto.items())), ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Listo: {GEN.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
