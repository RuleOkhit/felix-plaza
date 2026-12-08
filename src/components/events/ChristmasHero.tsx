"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";
import type { FelixEvent } from "@/data/events";
import { getLenis } from "@/components/layout/SmoothScroll";
import { smoothScrollTo } from "@/lib/motion";
import { startSnow } from "./christmas-snow";
import css from "./ChristmasHero.module.css";

// Full-screen opener for Paris Lights & Christmas Nights (an event's
// `opener: "christmas"`). The creative puts itself together, from pieces cut
// out of it (public/images/events/paris-christmas/opener):
//
//   a snowy night, close on the Eiffel Tower, whose lights climb to the top;
//   Santa's sleigh swoops in across the sky and lands in front of it; the
//   camera pulls back as the name is written and the rest arrives; and last,
//   the advent door swings open and the lights come on inside.
//
// Every piece stops exactly where the creative has it, so the finished
// creative can be shown over the top without anything appearing to change.
// After that only a little snow and the tower's sparkle are left moving.
// The hero runs up under the page header, which is see-through over it (see
// HERO_PAGES in data/site.ts).
// The timing is in ChristmasHero.module.css, the snow in christmas-snow.ts.
//
// It starts once its pictures are ready. On a connection too slow for that,
// or for anyone who prefers less motion, the creative is simply shown.

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DIR = `${BASE}/images/events/paris-christmas`;
const OPENER = `${DIR}/opener`;
const DESKTOP = "(min-width: 768px)";
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// How long to wait for the pictures, and when (ms into the scene) the last
// piece has landed. There is no door on phones, so it is over sooner.
const PATIENCE = 6000;
const LANDED = 5300;
const LANDED_PHONE = 5050;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// The page header's height once the page has scrolled, with a little air.
const HEADER = 78;

type Box = [x: number, y: number, w: number, h: number];

/** Something at a place on the creative, given in the creative's own pixels. */
function Layer({
  at: [x, y, w, h],
  className = "",
  desk,
  boxRef,
  children,
}: {
  at: Box;
  className?: string;
  /** Only on the wide creative */
  desk?: boolean;
  boxRef?: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}) {
  return (
    <div
      ref={boxRef}
      className={`${css.layer} ${className} ${desk ? "max-md:hidden" : ""}`}
      style={{ "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** A cut-out. Ones only used on desktop are not downloaded on phones. */
function Cut({ name, desk, className }: { name: string; desk?: boolean; className?: string }) {
  const src = `${OPENER}/${name}.webp`;
  return (
    <picture>
      {desk && <source media={DESKTOP} srcSet={src} />}
      <img src={desk ? BLANK : src} alt="" decoding="async" className={className} />
    </picture>
  );
}

/** Snow at night, lit from where the tower stands. */
function Hills() {
  return (
    <svg viewBox="-100 890 3440 560" preserveAspectRatio="none">
      <defs>
        <radialGradient id="snow-lit" gradientUnits="userSpaceOnUse" cx="1935" cy="960" r="1250">
          <stop offset="0" stopColor="#e9c191" />
          <stop offset="0.16" stopColor="#b07c68" />
          <stop offset="0.45" stopColor="#5d3036" />
          <stop offset="1" stopColor="#270d15" />
        </radialGradient>
        <linearGradient id="snow-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#150509" stopOpacity="0" />
          <stop offset="1" stopColor="#150509" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        fill="url(#snow-lit)"
        d="M-100 1075C300 985 620 1010 960 1062C1240 1105 1480 1010 1760 975C1960 950 2120 978 2340 1030C2640 1100 2920 1010 3340 1060V1450H-100Z"
      />
      <path
        fill="url(#snow-dusk)"
        d="M-100 1075C300 985 620 1010 960 1062C1240 1105 1480 1010 1760 975C1960 950 2120 978 2340 1030C2640 1100 2920 1010 3340 1060V1450H-100Z"
      />
      <path
        fill="url(#snow-lit)"
        d="M-100 1250C380 1130 840 1200 1260 1190C1660 1180 1840 1100 2260 1150C2660 1198 2960 1240 3340 1160V1450H-100Z"
      />
      <path
        fill="url(#snow-dusk)"
        d="M-100 1250C380 1130 840 1200 1260 1190C1660 1180 1840 1100 2260 1150C2660 1198 2960 1240 3340 1160V1450H-100Z"
      />
    </svg>
  );
}

export default function ChristmasHero({ event }: { event: FelixEvent }) {
  const reduced = Boolean(useReducedMotion());
  // wait: loading. play: the scene. end: the creative fades in over it.
  // done: the scene is taken away.
  const [stage, setStage] = useState<"wait" | "play" | "end" | "done">("wait");
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const tower = useRef<HTMLDivElement>(null);
  const sleigh = useRef<HTMLDivElement>(null);
  const title1 = useRef<HTMLDivElement>(null);
  const title2 = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);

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

    const finish = () => {
      setStage("end");
      after(700, () => setStage("done"));
      after(2000, () => {
        if (touched || window.scrollY > 40) return;
        const clear = name.current!.getBoundingClientRect().top + window.scrollY - HEADER;
        const target = Math.round(Math.min(window.innerHeight * 0.16, 150, Math.max(clear, 0)));
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { duration: 2.6, easing: easeInOutCubic });
        else smoothScrollTo(target, 2600, easeInOutCubic);
      });
    };

    const snow = startSnow(canvas.current!, { tower, sleigh, title1, title2, room });
    const images = [...board.current!.querySelectorAll("img")];
    const ready = Promise.all(images.map((i) => i.decode().catch(() => {}))).then(() => true);
    const late = new Promise<boolean>((done) => after(PATIENCE, () => done(false)));
    Promise.race([ready, late]).then((inTime) => {
      if (over) return;
      snow.play(inTime);
      if (!inTime) return finish();
      setStage("play");
      after(window.matchMedia(DESKTOP).matches ? LANDED : LANDED_PHONE, finish);
    });

    return () => {
      over = true;
      snow.stop();
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [reduced]);

  return (
    <section
      data-stage={stage}
      className={`${css.hero} relative h-svh min-h-[520px] overflow-hidden bg-[#14060b] md:landscape:min-h-[min(100vw/2.08,100svh+64px)] md:portrait:h-[62vw]`}
    >
      <div className={`${css.frame} absolute inset-0 overflow-hidden`}>
        {/* A soft, blurred copy of the creative, for very wide screens */}
        <picture className="max-md:hidden">
          <source media={DESKTOP} srcSet={`${BASE}${event.poster.landscape!.src}`} />
          <img
            src={BLANK}
            alt=""
            aria-hidden
            loading="lazy"
            className={`${css.surround} pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-3xl brightness-90`}
          />
        </picture>

        <Link href={`/events/${event.slug}`} className="absolute inset-0 block">
          <div className={css.camera}>
            <div ref={board} className={css.board}>
              {stage !== "done" && (
                <div aria-hidden className={css.scene}>
                  <picture>
                    <source media={DESKTOP} srcSet={`${OPENER}/plate.webp`} />
                    <img src={`${OPENER}/plate-phone.webp`} alt="" className={css.fill} />
                  </picture>

                  {/* The sides, under the night */}
                  <Layer desk at={[163, 503, 829, 937]} className={css.boy}>
                    <Cut desk name="boy" />
                  </Layer>
                  <Layer desk at={[890, -520, 228, 861]} className={css.garland}>
                    <Cut desk name="garland" />
                  </Layer>
                  <Layer desk at={[2585, 320, 564, 662]} className={css.room}>
                    <Cut desk name="room" />
                  </Layer>
                  <Layer desk at={[2299, 0, 255, 176]} className={css.bells}>
                    <Cut desk name="bells" />
                  </Layer>
                  <div className={`${css.doorway} max-md:hidden`}>
                    <Layer desk at={[2593, 335, 640, 620]} className={css.door}>
                      <Cut desk name="door-front" />
                      <Cut desk name="door-back" className={css.doorback} />
                    </Layer>
                  </div>
                  <div className={`${css.fill} ${css.night}`} />
                  <Layer desk at={[2200, 100, 1334, 1100]} className={css.spill} />

                  {/* The tower */}
                  <Layer at={[1440, 330, 1000, 900]} className={css.glow} />
                  <div className={css.beacon} />
                  <Layer at={[1784, 484, 311, 517]} className={css.tower}>
                    <Cut name="tower" />
                  </Layer>
                  <Layer at={[-100, 890, 3440, 560]} className={css.hills}>
                    <Hills />
                  </Layer>

                  {/* The sleigh, and the presents it lands behind */}
                  <Layer at={[1155, 639, 1128, 801]} className={css.across}>
                    <div className={css.down}>
                      <div ref={sleigh} className={css.near}>
                        <Cut name="sleigh" />
                      </div>
                    </div>
                  </Layer>
                  <Layer at={[1050, 1187, 543, 253]} className={css.front}>
                    <Cut name="front" />
                  </Layer>

                  {/* The name */}
                  <Layer boxRef={title1} at={[1280, 197, 654, 106]} className={`${css.title} ${css.title1}`}>
                    <Cut name="title1" />
                  </Layer>
                  <Layer boxRef={title2} at={[1227, 286, 787, 102]} className={`${css.title} ${css.title2}`}>
                    <Cut name="title2" />
                  </Layer>
                  <Layer at={[1347, 441, 550, 160]} className={css.dates}>
                    <Cut name="dates" />
                  </Layer>
                </div>
              )}

              {/* The creative, over the top at the end */}
              <picture>
                <source media={DESKTOP} srcSet={`${DIR}/hero-desktop.webp`} />
                <img
                  src={`${DIR}/hero-phone.webp`}
                  alt={`${event.title}, ${event.when}`}
                  fetchPriority="high"
                  className={`${css.fill} ${css.art}`}
                />
              </picture>

              {/* Where the tower, the advent window and the name are: for the sparkles, and the drift */}
              <Layer boxRef={tower} at={[1784, 484, 311, 517]} />
                <Layer boxRef={name} at={[1227, 150, 787, 238]} />
              <Layer boxRef={room} desk at={[2585, 320, 564, 662]} />
            </div>
          </div>
        </Link>

        <div className={css.shade} />
        <canvas ref={canvas} aria-hidden className={`${css.snow} pointer-events-none absolute inset-0 h-full w-full`} />
      </div>
    </section>
  );
}
