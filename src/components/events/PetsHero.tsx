"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";
import type { FelixEvent } from "@/data/events";
import { getLenis } from "@/components/layout/SmoothScroll";
import { smoothScrollTo } from "@/lib/motion";
import { startConfetti } from "./pets-confetti";
import css from "./PetsHero.module.css";

// Full-screen opener for the Christmas Party With Furry Friends (an event's
// `opener: "pets"`), built from pieces cut out of its two creatives
// (public/images/events/furry-friends/opener).
//
//   Wide: paw prints lead up to a gift box, which shakes. The lid lifts and
//   somebody peeks out, then it pops and a dog and a cat leap up in a burst
//   of confetti and biscuits. The lid comes back down beside the box and the
//   rest of the creative arrives as the camera pulls back.
//
//   Tall (d- and p- in the file names): a present drops into the snow, three
//   dogs bound in to sit by it, and a poodle in sunglasses lands on top.
//
// Every piece stops exactly where the creative has it, so the finished
// creative can be shown over the top at the end. The hero runs up under the
// page header (see HERO_PAGES in data/site.ts); the creative's own Felix
// Plaza logo is left off here because the header is already showing it.
//
// It starts once its pictures are ready. On a connection too slow for that,
// or for anyone who prefers less motion, the creative is simply shown.

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DIR = `${BASE}/images/events/furry-friends`;
const DESKTOP = "(min-width: 768px)";
const PHONE = "(max-width: 767.98px)";
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// How long to wait for the pictures, and when (ms into the scene) the last
// piece has landed.
const PATIENCE = 6000;
const LANDED = 4550;
const LANDED_PHONE = 3950;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// The page header's height once the page has scrolled, with a little air.
const HEADER = 78;

type Box = [x: number, y: number, w: number, h: number];
type Ref = RefObject<HTMLDivElement | null>;

/** Something at a place on the board, given in the board's own pixels. */
function Layer({
  at: [x, y, w, h],
  className = "",
  boxRef,
  style,
  children,
}: {
  at: Box;
  className?: string;
  boxRef?: Ref;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      ref={boxRef}
      className={`${css.layer} ${className}`}
      style={{ "--x": x, "--y": y, "--w": w, "--h": h, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Makes a layer a board of its own, so what is inside keeps its place. */
function Within({ at, className = "", children }: { at: Box; className?: string; children: ReactNode }) {
  const [x, y, w, h] = at;
  return (
    <Layer at={at} className={className}>
      <div className="absolute inset-0" style={{ "--x0": x, "--y0": y, "--bw": w, "--bh": h } as CSSProperties}>
        {children}
      </div>
    </Layer>
  );
}

/** A picture used at one size of screen only, and not downloaded at the other. */
function Cut({ src, on, className, alt = "" }: { src: string; on: string; className?: string; alt?: string }) {
  return (
    <picture>
      <source media={on} srcSet={`${DIR}/${src}.webp`} />
      <img src={BLANK} alt={alt} decoding="async" className={className} />
    </picture>
  );
}
const Wide = ({ name }: { name: string }) => <Cut on={DESKTOP} src={`opener/d-${name}`} />;
const Tall = ({ name }: { name: string }) => <Cut on={PHONE} src={`opener/p-${name}`} />;

/** Paw prints, one after another. Each is [x, y, size, degrees turned]. */
function Prints({ steps, colour }: { steps: [number, number, number, number][]; colour: string }) {
  return steps.map(([x, y, size, turn], i) => (
    <Layer key={i} at={[x, y, size, size]} className={css.print} style={{ "--i": i } as CSSProperties}>
      <svg viewBox="0 0 100 100" fill={colour}>
        {/* Lying on the ground, so flattened a little */}
        <g transform={`translate(50 50) scale(1 .62) rotate(${turn}) translate(-50 -50)`}>
          <path d="M50 46c-14 0-27 15-27 29 0 9 7 13 15 13 5 0 8-2 12-2s7 2 12 2c8 0 15-4 15-13 0-14-13-29-27-29Z" />
          <ellipse cx="18" cy="46" rx="9" ry="13" transform="rotate(-24 18 46)" />
          <ellipse cx="38" cy="25" rx="9.5" ry="14.5" transform="rotate(-8 38 25)" />
          <ellipse cx="62" cy="25" rx="9.5" ry="14.5" transform="rotate(8 62 25)" />
          <ellipse cx="82" cy="46" rx="9" ry="13" transform="rotate(24 82 46)" />
        </g>
      </svg>
    </Layer>
  ));
}

const WIDE_STEPS = Array.from(
  { length: 8 },
  (_, i): [number, number, number, number] => [500 + i * 80, i % 2 ? 1372 : 1318, 62, 90 + (i % 2 ? 8 : -8)],
);
const TALL_STEPS = Array.from(
  { length: 5 },
  (_, i): [number, number, number, number] => [215 + i * 62, (i % 2 ? 2060 : 2100) - i * 22, 70, 62 + (i % 2 ? 9 : -9)],
);

export default function PetsHero({ event }: { event: FelixEvent }) {
  const reduced = Boolean(useReducedMotion());
  // wait: loading. play: the scene. end: the creative fades in over it.
  // done: the scene is taken away.
  const [stage, setStage] = useState<"wait" | "play" | "end" | "done">("wait");
  const hero = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLDivElement>(null);
  const present = useRef<HTMLDivElement>(null);
  const wideName = useRef<HTMLDivElement>(null);
  const tallName = useRef<HTMLDivElement>(null);

  // Runs the scene once the pictures are in, then lets the page drift down a
  // little, unless the visitor has moved, to show there is more below. It stops
  // short of taking any of the lettering under the header.
  // (With less motion, the stylesheet shows the creative and none of this runs.)
  useEffect(() => {
    if (reduced) return;
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    let over = false;
    let touched = false;
    const stop = () => {
      touched = true;
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    const wide = window.matchMedia(DESKTOP).matches;

    const finish = () => {
      setStage("end");
      after(750, () => setStage("done"));
      after(2000, () => {
        if (touched || window.scrollY > 40) return;
        const name = (wide ? wideName : tallName).current!.getBoundingClientRect();
        const clear = Math.max(name.top + window.scrollY - HEADER, 0);
        const target = Math.round(Math.min(window.innerHeight * 0.16, 150, clear));
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { duration: 2.6, easing: easeInOutCubic });
        else smoothScrollTo(target, 2600, easeInOutCubic);
      });
    };

    const biscuits = ["bone", "paw"].map((n) => {
      const img = new window.Image();
      img.src = `${DIR}/opener/d-${n}.webp`;
      return img;
    });
    const confetti = startConfetti(canvas.current!, { box, heart, present }, biscuits, wide);
    const images = [...hero.current!.querySelectorAll("img"), ...biscuits];
    const ready = Promise.all(images.map((i) => i.decode().catch(() => {}))).then(() => true);
    const late = new Promise<boolean>((done) => after(PATIENCE, () => done(false)));
    Promise.race([ready, late]).then((inTime) => {
      if (over) return;
      confetti.play(inTime);
      if (!inTime) return finish();
      setStage("play");
      after(wide ? LANDED : LANDED_PHONE, finish);
    });

    return () => {
      over = true;
      confetti.stop();
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [reduced]);

  const playing = stage !== "done";
  const title = `${event.title}, ${event.when}`;

  return (
    <section
      ref={hero}
      data-stage={stage}
      className={`${css.hero} relative h-svh min-h-[520px] overflow-hidden bg-[#a90b06] md:landscape:min-h-[min(100vw/2.2,100svh+64px)] md:portrait:h-[62vw]`}
    >
      <Link href={`/events/${event.slug}`} className={`${css.frame} absolute inset-0 block overflow-hidden`}>
        {/* Wide */}
        <div className={`${css.camera} ${css.cameraWide} max-md:hidden`}>
          <div className={`${css.board} ${css.wide}`}>
            {playing && (
              <div aria-hidden className={css.scene}>
                <Cut on={DESKTOP} src="opener/d-plate" className={css.fill} />
                <div className={`${css.fill} ${css.dusk}`} />
                <Prints steps={WIDE_STEPS} colour="rgba(150,84,48,.62)" />

                <Layer at={[149, 0, 221, 702]} className={css.baubles}>
                  <Wide name="baubles" />
                </Layer>
                <Layer at={[1899, 774, 237, 235]} className={css.caneLeft}>
                  <Wide name="cane1" />
                </Layer>
                <Layer at={[2054, 705, 168, 296]} className={css.caneRight}>
                  <Wide name="cane2" />
                </Layer>
                <Layer at={[1745, 1047, 381, 276]} className={css.lid}>
                  <Wide name="lid" />
                </Layer>

                {/* The box and who is in it, back to front */}
                <Within at={[956, 100, 996, 1244]} className={css.crate}>
                  <Layer at={[1156, 965, 596, 60]} className={css.wall}>
                    <Wide name="wall" />
                  </Layer>
                  <Layer at={[1054, 560, 800, 800]} className={css.flash} />
                  <Within at={[956, 100, 996, 1200]} className={css.inside}>
                    <Layer at={[1148, 607, 367, 523]} className={css.dog}>
                      <Wide name="dog" />
                    </Layer>
                    <Layer at={[1486, 712, 269, 418]} className={css.cat}>
                      <Wide name="cat" />
                    </Layer>
                  </Within>
                  <Layer at={[1156, 1021, 596, 323]}>
                    <Wide name="box" />
                  </Layer>
                  <Layer at={[1196, 1095, 517, 191]} className={css.words}>
                    <Wide name="words" />
                  </Layer>
                  <Layer at={[1138, 853, 632, 230]} className={css.lidShut}>
                    <Wide name="lid-shut" />
                  </Layer>
                </Within>

                <Layer at={[1677, 960, 145, 126]} className={css.bone}>
                  <Wide name="bone" />
                </Layer>
                <Layer at={[1682, 1256, 115, 115]} className={css.ball}>
                  <Wide name="ball" />
                </Layer>
                <Layer at={[300, 1065, 764, 108]} className={css.unroll}>
                  <Wide name="banner" />
                </Layer>
                <Layer at={[380, 541, 662, 470]} className={css.sign}>
                  <Wide name="sign" />
                </Layer>
                <Layer at={[983, 798, 114, 118]} className={css.stamp}>
                  <Wide name="paw" />
                </Layer>
                <Layer at={[274, 1266, 718, 164]} className={css.rise}>
                  <Wide name="tag" />
                </Layer>
              </div>
            )}
            <Cut on={DESKTOP} src="hero-desktop" alt={title} className={`${css.fill} ${css.art}`} />
            {/* Where things are, for the confetti and the drift */}
            <Layer boxRef={box} at={[1156, 1021, 596, 323]} />
            <Layer boxRef={heart} at={[1899, 705, 323, 304]} />
            <Layer boxRef={wideName} at={[380, 592, 662, 418]} />
          </div>
        </div>

        {/* Tall */}
        <div className={`${css.camera} ${css.cameraTall} md:hidden`}>
          <div className={`${css.board} ${css.tall}`}>
            {playing && (
              <div aria-hidden className={css.scene}>
                <Cut on={PHONE} src="opener/p-plate" className={css.fill} />
                <div className={`${css.fill} ${css.dusk}`} />
                <Prints steps={TALL_STEPS} colour="rgba(150,140,158,.55)" />

                <Layer at={[187, 1029, 708, 104]} className={`${css.rise} ${css.line}`}>
                  <Tall name="line" />
                </Layer>
                <Layer at={[81, 1322, 316, 176]} className={`${css.rise} ${css.fun}`}>
                  <Tall name="left" />
                </Layer>
                <Layer at={[701, 1322, 314, 176]} className={`${css.rise} ${css.fun}`}>
                  <Tall name="right" />
                </Layer>
                <Layer at={[195, 1154, 691, 108]} className={css.unroll}>
                  <Tall name="banner" />
                </Layer>
                <Layer at={[180, 1212, 62, 60]} className={css.stamp}>
                  <Tall name="bell" />
                </Layer>
                <Layer at={[835, 1123, 98, 101]} className={css.stamp}>
                  <Tall name="paw" />
                </Layer>

                <Layer at={[283, 1510, 529, 598]} className={css.present}>
                  <Tall name="box" />
                </Layer>
                <Layer at={[429, 1240, 242, 338]} className={css.poodle}>
                  <Tall name="poodle" />
                </Layer>
                <Layer at={[95, 1681, 410, 486]} className={css.jack}>
                  <Tall name="jack" />
                </Layer>
                <Layer at={[608, 1662, 319, 499]} className={css.golden}>
                  <Tall name="golden" />
                </Layer>
                <Layer at={[440, 1758, 228, 416]} className={css.dachs}>
                  <Tall name="dachs" />
                </Layer>
                <Layer at={[200, 514, 682, 490]} className={css.sign}>
                  <Tall name="sign" />
                </Layer>
              </div>
            )}
            <Cut on={PHONE} src="hero-phone" alt={title} className={`${css.fill} ${css.art}`} />
            <Layer boxRef={present} at={[283, 1510, 529, 598]} />
            <Layer boxRef={tallName} at={[200, 560, 682, 435]} />
          </div>
        </div>
      </Link>

      <div className={css.shade} />
      <canvas ref={canvas} aria-hidden className={`${css.confetti} pointer-events-none absolute inset-0 h-full w-full`} />
    </section>
  );
}
