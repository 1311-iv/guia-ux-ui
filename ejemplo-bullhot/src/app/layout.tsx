import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { negocio } from "@/config/menu";
import { scriptPrecarga } from "@/lib/precarga-inicial";
import capasPortada from "../../public/fotos/hambur-gruesa/capas.json";
import "./globals.css";

// FUENTES: aquí iban las tres fuentes de la marca y se quitaron a propósito. Cada proyecto elige
// las suyas (ver guia/04-tipografia.md en la raíz del repo). Lo que sí es estructura:
//  - Tres voces: rótulo (lo que tiene nombre), lectura (todo lo que se lee y se toca) y remate
//    (las notas de la casa). Cada una se conecta a una variable: --fuente-rotulo,
//    --fuente-texto y --fuente-remate.
//  - Tres pesos en la de lectura: 400 para leer, 500 para lo secundario, 700 para actuar y para
//    el dinero (un 600 cae en 700).
//  - Fuentes con licencia: se revisa antes de publicar y nunca se le pasan los archivos al cliente
//    si la licencia no lo permite.
const rotulo = { variable: "" }; // ← next/font de TU fuente de rótulo, con variable "--fuente-rotulo"
const texto = { variable: "" }; //  ← next/font de TU fuente de lectura, con variable "--fuente-texto"
const remate = { variable: "" }; // ← next/font de TU fuente de remate, con variable "--fuente-remate"

export const metadata: Metadata = {
  title: `${negocio.nombre} · ${negocio.giro} en ${negocio.ciudad}`,
  description: `Menú de ${negocio.nombre}: ${negocio.giro.toLowerCase()} en ${negocio.direccion}. Arma tu pedido y mándalo por WhatsApp.`,
  applicationName: negocio.nombre,
  openGraph: {
    title: `${negocio.nombre} · Menú`,
    description: `${negocio.giro} en {negocio.ciudad} Pide por WhatsApp.`,
    locale: "es_MX",
    type: "website",
  },
  robots: { index: false, follow: false }, // se abre a buscadores cuando salga de vista previa
};

export const viewport: Viewport = {
  themeColor: "<el color de fondo de TU proyecto>",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Si con datos malos falla la descarga de un script del sitio, la página se ve pero los
 * botones no responden. Esto la recarga sola (máximo 2 veces seguidas) para recuperarse.
 * Va en línea y al principio del <head> para escuchar antes de que lleguen los scripts.
 */
const RECUPERAR_SCRIPTS = `(function(){var k="bh-recarga";addEventListener("error",function(e){var t=e.target;if(!t||t.tagName!=="SCRIPT"||!t.src||t.src.indexOf("/_next/")<0)return;var n=+(sessionStorage.getItem(k)||0);if(n>=2)return;sessionStorage.setItem(k,n+1);setTimeout(function(){location.reload()},700)},true);addEventListener("load",function(){setTimeout(function(){sessionStorage.removeItem(k)},8000)})})();`;

/** El preloader de la primera visita (ver src/lib/precarga-inicial.ts). */
const PRECARGA = scriptPrecarga();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // La hamburguesa de la portada se pide desde el <head>, antes de que el navegador llegue a ella.
  for (const b of capasPortada.bloques) preload(b.src.lg.avif, { as: "image", type: "image/avif", fetchPriority: "high" });
  return (
    // El script del <head> le pone data-precarga, data-version y --carga antes de que React
    // llegue: por eso no se comparan al hidratar.
    <html lang="es-MX" className={`${rotulo.variable} ${texto.variable} ${remate.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: RECUPERAR_SCRIPTS }} />
        <script dangerouslySetInnerHTML={{ __html: PRECARGA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
