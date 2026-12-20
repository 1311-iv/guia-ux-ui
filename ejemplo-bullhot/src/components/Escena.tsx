"use client";

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Producto } from "@/config/tipos";
import { etiquetas as todasLasEtiquetas, type Etiqueta } from "@/config/etiquetas";
import { cargarCapas, fotoDe, tamanoCapas, type Capas } from "@/lib/fotos";
import { gsap, prefiereMenosMovimiento, punteroFino, registrarGsap, ScrollTrigger } from "@/lib/anim";

registrarGsap();

/** Cuánto se juntan los bloques en la pose "armada" (además de cerrar sus huecos). */
const APRIETE = 0.2;
/** Separación extra al hacer scroll (en % del alto del escenario, por bloque desde el centro). */
const ABRE_CON_SCROLL = 6;

export type Salida = { tipo: "origen" } | { tipo: "carrito"; destino: HTMLElement | null };
export type EscenaHandle = { salir: (s: Salida) => Promise<void> };

type Props = {
  producto: Producto;
  origen: HTMLElement | null;
  scroller: HTMLElement | null;
  vistaPrevia: boolean;
};

/** Una capa de la foto desarmada. Si su descarga falla, reintenta hasta 3 veces. */
function ImagenCapa({ f, style }: { f: { w: number; h: number; avif: string; webp: string }; style: React.CSSProperties }) {
  const [intento, setIntento] = useState(0);
  const r = (u: string) => (intento ? `${u}?r=${intento}` : u);
  return (
    <picture key={intento} className="bloque" style={style}>
      <source type="image/avif" srcSet={r(f.avif)} />
      <img
        src={r(f.webp)}
        alt=""
        width={f.w}
        height={f.h}
        decoding="async"
        draggable={false}
        onError={() => {
          if (intento < 3) setTimeout(() => setIntento((n) => n + 1), 1000 * (intento + 1));
        }}
      />
    </picture>
  );
}

type Geo = { sw: number; sh: number; sx: number; sy: number; colX: number; col: number; aw: number; ah: number; angosto: boolean };
type Colocada = { texto: string; confirmar: boolean; bloque: number; ax: number; ay: number; ty: number; lineas: number };

function geometria(caja: { w: number; h: number }, aspecto2: number, aspecto1: number): Geo {
  const angosto = caja.w < 640;
  const col = angosto ? Math.min(138, caja.w * 0.36) : 190;
  const hueco = angosto ? 16 : 26;
  let sh = caja.h * 0.96;
  let sw = sh * aspecto2;
  const maxW = caja.w - col - hueco - (angosto ? 20 : 40);
  if (sw > maxW) {
    sw = maxW;
    sh = sw / aspecto2;
  }
  const grupo = sw + hueco + col;
  const sx = Math.max(angosto ? 10 : 20, (caja.w - grupo) / 2);
  const sy = (caja.h - sh) / 2;
  const aw = Math.min(sw * 1.08, caja.w - 2 * sx);
  return { sw, sh, sx, sy, colX: sw + hueco, col, aw, ah: aw / aspecto1, angosto };
}

function colocar(capas: Capas, lista: Etiqueta[], g: Geo, mostrarSinConfirmar: boolean): Colocada[] {
  const visibles = lista.filter((e) => e.confirmada || mostrarSinConfirmar);
  const n = capas.bloques[0]?.bordes.der.length ?? 1;
  const items: Colocada[] = visibles.map((e) => {
    const yn = (e.y - capas.origen.y) / capas.h;
    const k = Math.max(0, Math.min(n - 1, Math.floor(yn * n)));
    let mejor = 0;
    let puntaje = Infinity;
    capas.bloques.forEach((b, i) => {
      const dentro = yn >= b.y && yn <= b.y + b.h;
      const tieneBorde = b.bordes.der[k] !== null;
      const p = (dentro ? 0 : 10) + (tieneBorde ? 0 : 5) + Math.abs(b.y + b.h / 2 - yn);
      if (p < puntaje) {
        puntaje = p;
        mejor = i;
      }
    });
    const b = capas.bloques[mejor];
    const borde = b.bordes.der[k] ?? b.x + b.w;
    return { texto: e.texto, confirmar: !e.confirmada, bloque: mejor, ax: borde * g.sw + 4, ay: yn * g.sh, ty: 0, lineas: renglones(e.texto, g) };
  });
  items.sort((a, b) => a.ay - b.ay);
  // Separación entre una etiqueta y la anterior: más si alguna de las dos ocupa 2 renglones.
  const gap = g.angosto ? 22 : 28;
  const renglon = g.angosto ? 13 : 15;
  const sep = (i: number) => gap + ((items[i - 1].lineas - 1) + (items[i].lineas - 1)) * (renglon / 2);
  for (let i = 0; i < items.length; i++) items[i].ty = i === 0 ? items[i].ay : Math.max(items[i].ay, items[i - 1].ty + sep(i));
  const ultima = items[items.length - 1];
  const exceso = ultima ? ultima.ty + ((ultima.lineas - 1) * renglon) / 2 - (g.sh - 6) : 0;
  if (exceso > 0) {
    for (const it of items) it.ty -= exceso;
    for (let i = 0; i < items.length; i++) {
      const arriba = 6 + ((items[i].lineas - 1) * renglon) / 2;
      items[i].ty = Math.max(items[i].ty, i === 0 ? arriba : items[i - 1].ty + sep(i));
    }
  }
  return items;
}

/** Cuántos renglones ocupa una etiqueta en la columna (aprox.; los textos largos se parten). */
function renglones(texto: string, g: Geo): number {
  // Ancho promedio de una mayúscula con su espaciado, en la fuente de lectura (peso 500) (medido:
  // ~7.1 px a 11 px). Un poco de más, para que la separación nunca quede corta.
  const letra = g.angosto ? 7.4 : 8;
  return Math.min(3, Math.max(1, Math.ceil((texto.length * letra) / g.col)));
}

export const Escena = forwardRef<EscenaHandle, Props>(function Escena({ producto, origen, scroller, vistaPrevia }, ref) {
  const foto = fotoDe(producto.foto)!;
  const caja = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const armada = useRef<HTMLDivElement>(null);
  const armadaImg = useRef<HTMLImageElement>(null);
  const capasEl = useRef<HTMLDivElement>(null);
  const pistas = useRef<(HTMLDivElement | null)[]>([]);
  const pars = useRef<(HTMLDivElement | null)[]>([]);
  const estado = useRef({ entrando: true, explotada: false, saliendo: false });

  const [capas, setCapas] = useState<Capas | null>(null);
  const [errorCapas, setErrorCapas] = useState(false);
  /** Con datos lentos las capas tardan: si pasa más de ~1 s se avisa que viene en camino. */
  const [tardando, setTardando] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      if (!estado.current.explotada && !estado.current.saliendo) setTardando(true);
    }, 1100);
    return () => clearTimeout(t);
  }, []);
  const [cajaTam, setCajaTam] = useState<{ w: number; h: number } | null>(null);
  const [tam] = useState(() => tamanoCapas());
  const [srcArmada] = useState(() => {
    const desdeTarjeta = origen?.querySelector("img")?.currentSrc;
    return desdeTarjeta || foto.armada.variantes[Math.min(3, foto.armada.variantes.length - 1)].webp;
  });

  const reducido = useMemo(() => prefiereMenosMovimiento(), []);
  const g = useMemo(
    () => (cajaTam ? geometria(cajaTam, foto.explotada.w / foto.explotada.h, foto.armada.w / foto.armada.h) : null),
    [cajaTam, foto],
  );
  const lista = todasLasEtiquetas[producto.foto ?? ""] ?? [];
  const colocadas = useMemo(() => (capas && g ? colocar(capas, lista, g, vistaPrevia) : []), [capas, g, lista, vistaPrevia]);

  // Pose armada de cada bloque (px) y escala inicial de la pila.
  const pose = useMemo(() => {
    if (!capas || !g) return null;
    const bs = capas.bloques;
    const arriba = Math.min(...bs.map((b) => b.y + b.armado));
    const abajo = Math.max(...bs.map((b) => b.y + b.h + b.armado));
    const C = (arriba + abajo) / 2;
    const ys = bs.map((b) => (b.armado + (C - (b.y + b.h / 2 + b.armado)) * APRIETE) * g.sh);
    const alto = (abajo - arriba) * (1 - APRIETE * 0.9) * g.sh;
    const escala = Math.max(0.62, Math.min(1, (g.ah * 1.18) / alto));
    return { ys, escala };
  }, [capas, g]);

  /* ───── medir la caja ───── */
  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    const medir = () => setCajaTam({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ───── cargar capas ───── */
  useEffect(() => {
    let vivo = true;
    if (!producto.foto) return;
    cargarCapas(producto.foto)
      .then((c) => vivo && setCapas(c))
      .catch(() => vivo && setErrorCapas(true));
    return () => {
      vivo = false;
    };
  }, [producto.foto]);

  /* ───── 1. la foto viaja desde la tarjeta (FLIP) ───── */
  const vuelo = useRef<Promise<void> | null>(null);
  useLayoutEffect(() => {
    if (!g || vuelo.current) return;
    const el = armada.current!;
    gsap.set(el, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, autoAlpha: 1 });
    if (origen) origen.style.visibility = "hidden";
    const r0 = origen?.getBoundingClientRect();
    const r1 = el.getBoundingClientRect();
    if (reducido || !r0 || r0.width === 0) {
      if (!reducido) gsap.from(el, { autoAlpha: 0, scale: 0.92, duration: 0.5 });
      vuelo.current = Promise.resolve();
      return;
    }
    vuelo.current = new Promise((ok) => {
      gsap.fromTo(
        el,
        {
          x: r0.left + r0.width / 2 - (r1.left + r1.width / 2),
          y: r0.top + r0.height / 2 - (r1.top + r1.height / 2),
          scale: r0.width / r1.width,
          rotation: -4,
        },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.85, ease: "expo.out", onComplete: () => ok() },
      );
    });
  }, [g, origen, reducido]);

  // Al desmontar, la tarjeta vuelve a verse (si la salida no lo hizo ya).
  useEffect(() => () => {
    if (origen) origen.style.visibility = "";
  }, [origen]);

  /* ───── 2. se desarma (cuando ya cargaron las capas y terminó el vuelo) ───── */
  useLayoutEffect(() => {
    if (!capas || !g || !pose || !capasEl.current || estado.current.explotada) return;
    const bloques = pistas.current.filter(Boolean) as HTMLDivElement[];
    const etiq = capasEl.current.querySelectorAll<HTMLElement>(".etiqueta");
    gsap.set(capasEl.current, { autoAlpha: 0, scale: pose.escala, transformOrigin: "50% 50%" });
    bloques.forEach((b, i) => gsap.set(b, { y: pose.ys[i] }));
    etiq.forEach((e) => ocultarEtiqueta(e));

    const imgs = Array.from(capasEl.current.querySelectorAll("img"));
    const decodificadas = Promise.all(
      imgs.map((im) => (im.complete ? im.decode?.().catch(() => {}) : new Promise((ok) => {
        im.addEventListener("load", ok, { once: true });
        im.addEventListener("error", ok, { once: true });
      }))),
    );
    const limite = new Promise((ok) => setTimeout(ok, 6000));
    let cancelado = false;
    Promise.all([vuelo.current, Promise.race([decodificadas, limite])]).then(() => {
      if (cancelado || estado.current.saliendo) return;
      estado.current.explotada = true;
      setTardando(false);
      if (reducido) {
        gsap.set(capasEl.current, { autoAlpha: 1, scale: 1 });
        gsap.set(armada.current, { autoAlpha: 0 });
        bloques.forEach((b) => gsap.set(b, { y: 0 }));
        etiq.forEach((e) => mostrarEtiqueta(e, 0, true));
        return;
      }
      const tl = gsap.timeline();
      tl.to(capasEl.current, { autoAlpha: 1, duration: 0.3, ease: "suave" }, 0)
        .to(armada.current, { autoAlpha: 0, scale: 1.03, duration: 0.42, ease: "suave" }, 0.04)
        .to(capasEl.current, { scale: 1, duration: 1.25, ease: "expo.out" }, 0.06)
        .to(bloques, { y: 0, duration: 1.25, ease: "expo.out", stagger: { each: 0.045, from: "center" } }, 0.06);
      Array.from(etiq)
        .sort((a, b) => Number(a.dataset.orden) - Number(b.dataset.orden))
        .forEach((e, i) => tl.add(() => mostrarEtiqueta(e, 0), 0.62 + i * 0.065));
    });
    return () => {
      cancelado = true;
    };
  }, [capas, g, pose, reducido]);

  /* ───── 3. scroll: la pila se abre un poco más (atado 1:1, rebobina) ───── */
  useEffect(() => {
    if (!scroller || !capas || reducido || !caja.current) return;
    const bloques = pistas.current.filter(Boolean) as HTMLDivElement[];
    const mitad = (bloques.length - 1) / 2;
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tl.to(bloques, { yPercent: (i) => (i - mitad) * ABRE_CON_SCROLL }, 0).to(stage.current, { scale: 0.92, y: -30 }, 0);
    const st = ScrollTrigger.create({
      scroller,
      trigger: caja.current,
      start: "top top",
      end: "bottom top",
      scrub: 0.35,
      animation: tl,
    });
    return () => {
      st.kill();
      tl.kill();
    };
  }, [scroller, capas, reducido]);

  /* ───── 4. parallax con el cursor (desktop) o con el giroscopio (Android) ───── */
  useEffect(() => {
    if (reducido || !capas || !stage.current || !caja.current) return;
    const pars0 = pars.current.filter(Boolean) as HTMLDivElement[];
    const mitad = (pars0.length - 1) / 2 || 1;
    const qx = pars0.map((p) => gsap.quickTo(p, "x", { duration: 0.9, ease: "power3.out" }));
    const qy = pars0.map((p) => gsap.quickTo(p, "y", { duration: 0.9, ease: "power3.out" }));
    gsap.set(stage.current, { transformPerspective: 1100 });
    const rx = gsap.quickTo(stage.current, "rotationX", { duration: 1, ease: "power3.out" });
    const ry = gsap.quickTo(stage.current, "rotationY", { duration: 1, ease: "power3.out" });
    const aplicar = (nx: number, ny: number, fuerza = 1) => {
      pars0.forEach((_, i) => {
        const prof = (i - mitad) / mitad; // -1 arriba … 1 abajo
        qx[i](nx * (8 + Math.abs(prof) * 10) * fuerza * (prof < 0 ? 1 : -1));
        qy[i](ny * 6 * prof * fuerza);
      });
      ry(nx * 9 * fuerza);
      rx(-ny * 6 * fuerza);
    };
    const el = caja.current;
    if (punteroFino()) {
      const mover = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        aplicar(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
      };
      const salir = () => aplicar(0, 0);
      el.addEventListener("pointermove", mover);
      el.addEventListener("pointerleave", salir);
      return () => {
        el.removeEventListener("pointermove", mover);
        el.removeEventListener("pointerleave", salir);
      };
    }
    const DOE = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: unknown } }).DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== "function") {
      const giro = (e: DeviceOrientationEvent) => {
        if (e.gamma === null || e.beta === null) return;
        const nx = Math.max(-1, Math.min(1, e.gamma / 28));
        const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
        aplicar(nx, ny, 0.7);
      };
      window.addEventListener("deviceorientation", giro);
      return () => window.removeEventListener("deviceorientation", giro);
    }
  }, [capas, reducido]);

  /* ───── salida: rebobina la entrada (o vuela al carrito) ───── */
  useImperativeHandle(ref, () => ({
    salir: (s: Salida) =>
      new Promise<void>((ok) => {
        estado.current.saliendo = true;
        const el = armada.current;
        if (!el) return ok();
        const bloques = pistas.current.filter(Boolean) as HTMLDivElement[];
        const etiq = capasEl.current?.querySelectorAll<HTMLElement>(".etiqueta") ?? [];
        const terminar = () => {
          if (origen && s.tipo === "origen") origen.style.visibility = "";
          ok();
        };
        if (reducido) {
          if (origen) origen.style.visibility = "";
          return ok();
        }
        gsap.killTweensOf([el, capasEl.current, ...bloques]);
        const tl = gsap.timeline({ onComplete: terminar });
        etiq.forEach((e) => tl.add(() => ocultarEtiqueta(e, true), 0));
        if (capasEl.current && pose && estado.current.explotada) {
          tl.to(bloques, { y: (i) => pose.ys[i], yPercent: 0, duration: 0.5, ease: "suave", stagger: { each: 0.02, from: "edges" } }, 0.05)
            .to(capasEl.current, { scale: pose.escala, duration: 0.5, ease: "suave" }, 0.05)
            .to(capasEl.current, { autoAlpha: 0, duration: 0.22, ease: "suave" }, 0.34)
            .to(el, { autoAlpha: 1, scale: 1, duration: 0.24, ease: "suave" }, 0.3);
        } else {
          tl.to(el, { autoAlpha: 1, duration: 0.15 }, 0);
        }
        tl.to(stage.current, { scale: 1, y: 0, rotationX: 0, rotationY: 0, duration: 0.4, ease: "suave" }, 0);

        // El destino se mide cuando ya terminó de armarse (el botón del carrito ya llegó a su lugar).
        tl.eventCallback("onComplete", null);
        tl.call(() => {
          const r1 = el.getBoundingClientRect();
          const x0 = gsap.getProperty(el, "x") as number;
          const y0 = gsap.getProperty(el, "y") as number;
          const s0 = gsap.getProperty(el, "scale") as number;
          const fin = gsap.timeline({ onComplete: terminar });
          if (s.tipo === "carrito" && s.destino) {
            const r = s.destino.getBoundingClientRect();
            const dx = r.left + r.width / 2 - (r1.left + r1.width / 2);
            const dy = r.top + r.height / 2 - (r1.top + r1.height / 2);
            const escala = s0 * Math.max(0.06, (r.height * 1.25) / r1.height);
            fin
              .to(el, { x: x0 + dx, duration: 0.72, ease: "power2.in" }, 0)
              .to(el, { y: y0 + dy, duration: 0.72, ease: "back.in(1.5)" }, 0)
              .to(el, { scale: escala, rotation: 30, duration: 0.72, ease: "power3.in" }, 0)
              .to(el, { autoAlpha: 0, duration: 0.1 }, 0.66);
            return;
          }
          const r0 = origen?.getBoundingClientRect();
          const visible = r0 && r0.width > 0 && r0.bottom > 0 && r0.top < window.innerHeight;
          if (s.tipo === "origen" && visible && r0) {
            fin.to(el, {
              x: x0 + r0.left + r0.width / 2 - (r1.left + r1.width / 2),
              y: y0 + r0.top + r0.height / 2 - (r1.top + r1.height / 2),
              scale: s0 * (r0.width / r1.width),
              rotation: -4,
              duration: 0.7,
              ease: "expo.inOut",
            });
          } else {
            fin.to(el, { autoAlpha: 0, scale: s0 * 0.9, duration: 0.3 });
          }
        });
      }),
  }), [origen, pose, reducido]);

  const fuente = (i: number) => capas?.bloques[i].src[tam];

  return (
    <div ref={caja} className="escena h-full" role="img" aria-label={`${producto.nombre} desarmada`}>
      {g && (
        <div
          ref={stage}
          className="escena-stage"
          style={{ left: g.sx, top: g.sy, width: g.sw, height: g.sh }}
        >
          <div ref={capasEl} className="escena-capas" style={{ visibility: "hidden" }}>
            {capas?.bloques.map((b, i) => {
              const f = fuente(i)!;
              const etiqs = colocadas
                .map((c, orden) => ({ ...c, orden }))
                .filter((c) => c.bloque === i);
              return (
                <div
                  key={i}
                  ref={(el) => {
                    pistas.current[i] = el;
                  }}
                  className="pista"
                  style={{ zIndex: capas.bloques.length - i }}
                >
                  <div
                    ref={(el) => {
                      pars.current[i] = el;
                    }}
                    className="pista-par"
                  >
                    <ImagenCapa
                      f={f}
                      style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                    />
                    {etiqs.map((c) => (
                      <EtiquetaVisual key={c.orden} c={c} colX={g.colX} col={g.col} angosto={g.angosto} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div ref={armada} className="escena-armada" style={{ width: g.aw, height: g.ah }}>
            <img ref={armadaImg} src={srcArmada} alt="" draggable={false} />
          </div>
        </div>
      )}
      {errorCapas && (
        <p className="absolute inset-x-0 bottom-2 text-center text-xs text-apagado">No se pudo cargar la vista desarmada.</p>
      )}
      {tardando && !errorCapas && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center" role="status">
          <span className="t-etiqueta flex items-center gap-2 rounded-[4px] bg-fondo/70 px-3 py-1.5 text-tenue backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-acento" aria-hidden />
            Desarmando…
          </span>
        </p>
      )}
      {colocadas.length > 0 && (
        <ul className="sr-only">
          {colocadas.map((c, i) => (
            <li key={i}>{c.texto}</li>
          ))}
        </ul>
      )}
    </div>
  );
});

function EtiquetaVisual({ c, colX, col, angosto }: { c: Colocada & { orden: number }; colX: number; col: number; angosto: boolean }) {
  const dx = colX - c.ax;
  const dy = c.ty - c.ay;
  const codo = Math.max(10, dx * 0.38);
  return (
    <div
      className="etiqueta"
      data-orden={c.orden}
      data-confirmar={c.confirmar}
      aria-hidden
      style={{ left: c.ax, top: c.ay }}
    >
      <svg width="1" height="1">
        <path d={`M0 0 H${codo} L${dx - 6} ${dy}`} pathLength={1} />
        <circle r={2.6} cx={0} cy={0} />
      </svg>
      <span
        className={`etiqueta-texto t-etiqueta ${angosto ? "!text-[11px] !tracking-[0.1em]" : ""}`}
        style={{ left: dx, top: dy, maxWidth: col }}
      >
        {c.texto}
      </span>
    </div>
  );
}

function ocultarEtiqueta(e: HTMLElement, animar = false) {
  const path = e.querySelector("path");
  const dot = e.querySelector("circle");
  const txt = e.querySelector<HTMLElement>(".etiqueta-texto");
  const d = animar ? 0.22 : 0;
  gsap.to(path, { strokeDasharray: 1, strokeDashoffset: 1, duration: d, ease: "suave", overwrite: true });
  gsap.to(dot, { scale: 0, svgOrigin: "0 0", duration: d, overwrite: true });
  gsap.to(txt, { clipPath: "inset(0% 100% 0% 0%)", x: -6, duration: d, ease: "suave", overwrite: true });
}

function mostrarEtiqueta(e: HTMLElement, delay = 0, instantaneo = false) {
  const path = e.querySelector("path");
  const dot = e.querySelector("circle");
  const txt = e.querySelector<HTMLElement>(".etiqueta-texto");
  const confirmar = e.dataset.confirmar === "true";
  const d = instantaneo ? 0 : 1;
  gsap.to(dot, { scale: 1, svgOrigin: "0 0", duration: 0.3 * d, delay, ease: "back.out(2)", overwrite: true });
  gsap.fromTo(
    path,
    { strokeDasharray: 1, strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      duration: 0.5 * d,
      delay,
      ease: "salida",
      overwrite: true,
      onComplete: () => {
        if (confirmar && path) gsap.set(path, { strokeDasharray: "0.012 0.012" });
      },
    },
  );
  gsap.to(txt, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.55 * d, delay: delay + 0.22 * d, ease: "salida", overwrite: true });
}
