import type { RefObject } from "react";

// The snow and sparkles over the Christmas opener (ChristmasHero.tsx), all on
// one canvas: snow drifting down, the Eiffel Tower's glitter, the trail behind
// the sleigh and the puff as it lands, glints as the name is written, and a
// burst as the advent door opens. The times match ChristmasHero.module.css.
// Once the scene is over only light snow and a little glitter carry on, and
// nothing is drawn while the hero is off screen.

type Place = RefObject<HTMLElement | null>;
type Places = Record<"tower" | "sleigh" | "title1" | "title2" | "room", Place>;

type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number; a: number };
type Spark = { x: number; y: number; vx: number; vy: number; g: number; life: number; span: number; r: number; gold: boolean };

// Seconds into the scene
const LIT_FROM = 0.2; // the tower's lights start to climb
const LIT_BY = 1.35; // and reach the top
const FLY: [number, number] = [1.25, 2.6];
const LAND = 2.5;
const WRITE1: [number, number] = [3.45, 4.2];
const WRITE2: [number, number] = [3.75, 4.5];
const DOOR = 4.45;
const OVER = 5.8;

// The tower's outline within its box: how far in its sides are, top to bottom.
const SIDES: [v: number, left: number, right: number][] = [
  [0.02, 0.43, 0.49],
  [0.2, 0.38, 0.57],
  [0.45, 0.31, 0.64],
  [0.58, 0.26, 0.69],
  [0.78, 0.08, 0.84],
  [0.96, 0.05, 0.92],
];

function towerPoint() {
  // More of them lower down, where the tower is wider
  const v = 0.02 + Math.pow(Math.random(), 0.75) * 0.9;
  const i = Math.max(1, SIDES.findIndex((s) => s[0] >= v));
  const [v0, l0, r0] = SIDES[i - 1];
  const [v1, l1, r1] = SIDES[i];
  const t = (v - v0) / (v1 - v0);
  const l = l0 + (l1 - l0) * t;
  const r = r0 + (r1 - r0) * t;
  return { u: l + (r - l) * Math.random(), v, phase: Math.random() * 6.28, speed: 2 + Math.random() * 3.5 };
}

/** A four pointed glint, drawn once and stamped from then on. */
function glintSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  glow.addColorStop(0, "rgba(255,214,130,0.75)");
  glow.addColorStop(1, "rgba(255,200,110,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(255,250,232,1)";
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 ? 2.6 : 30;
    g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
  }
  g.fill();
  return c;
}

function flakeSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const s = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  s.addColorStop(0, "rgba(255,255,255,1)");
  s.addColorStop(0.45, "rgba(255,255,255,0.75)");
  s.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = s;
  g.fillRect(0, 0, 32, 32);
  return c;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function startSnow(canvas: HTMLCanvasElement, at: Places) {
  const ctx = canvas.getContext("2d")!;
  const gold = glintSprite();
  const white = flakeSprite();
  const flakes: Flake[] = [];
  const sparks: Spark[] = [];
  const points = Array.from({ length: 64 }, towerPoint);
  let w = 0;
  let h = 0;
  let start = 0; // when the scene began, 0 before that
  let last = performance.now();
  let frame = 0;
  let puffed = false;
  let burst = false;
  let visible = true;

  const resize = () => {
    const first = !w;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!first || !w) return;
    const n = w < 768 ? 60 : 130;
    for (let i = 0; i < n; i++) {
      const near = Math.pow(Math.random(), 2.2);
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + near * (w < 768 ? 3 : 4),
        v: 22 + near * 70,
        sway: rand(6, 26),
        phase: rand(0, 6.28),
        a: rand(0.45, 0.9),
      });
    }
  };

  // Where something is on the canvas, wherever the camera has got to.
  const box = (place: Place) => {
    const r = place.current?.getBoundingClientRect();
    if (!r?.width) return null;
    const c = canvas.getBoundingClientRect();
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
  };

  const spark = (s: Omit<Spark, "life">) => {
    if (sparks.length < 260) sparks.push({ ...s, life: 0 });
  };

  const drawSnow = (dt: number, t: number) => {
    const over = t > OVER;
    // Thinning out once the creative is up
    const count = Math.round(flakes.length * (over ? Math.max(0.34, 1 - (t - OVER) * 0.4) : 1));
    for (let i = 0; i < count; i++) {
      const f = flakes[i];
      f.y += f.v * dt;
      f.phase += dt * 0.9;
      if (f.y > h + 8) {
        f.y = -8;
        f.x = Math.random() * w;
      }
      ctx.globalAlpha = f.a * (over ? 0.8 : 1);
      ctx.drawImage(white, f.x + Math.sin(f.phase) * f.sway - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
  };

  // The tower's glitter, following the lights up and then all over
  const drawTower = (now: number, t: number) => {
    const b = box(at.tower);
    if (!b) return;
    const over = t > OVER;
    const lit = (t - LIT_FROM) / (LIT_BY - LIT_FROM);
    ctx.globalCompositeOperation = "lighter";
    const n = over ? 26 : points.length;
    for (let i = 0; i < n; i++) {
      const p = points[i];
      if (1 - p.v > lit) continue;
      const k = (Math.sin(now * 0.001 * p.speed + p.phase) - 0.6) / 0.4;
      if (k <= 0) continue;
      const size = b.w * (0.05 + 0.1 * k) * (over ? 0.85 : 1.15);
      ctx.globalAlpha = k * (over ? 0.8 : 1);
      ctx.drawImage(gold, b.x + p.u * b.w - size / 2, b.y + p.v * b.h - size / 2, size, size);
    }
    // The flash as the lights reach the top
    const flash = (t - LIT_BY + 0.1) / 0.8;
    if (flash > 0 && flash < 1) {
      const k = Math.sin(flash * Math.PI);
      const size = b.w * 1.1 * k;
      ctx.globalAlpha = k;
      ctx.drawImage(gold, b.x + 0.455 * b.w - size / 2, b.y + 0.03 * b.h - size / 2, size, size);
    }
    ctx.globalCompositeOperation = "source-over";
  };

  // Glints along the edge of the lettering as it is written
  const writing = (t: number, [from, to]: [number, number], place: Place) => {
    if (t < from || t > to) return;
    const b = box(place);
    if (!b) return;
    const x = b.x + b.w * ((t - from) / (to - from));
    const size = b.h / 100;
    spark({ x: x + rand(-8, 8), y: b.y + rand(0.1, 0.95) * b.h, vx: rand(-10, 50), vy: rand(-40, 20), g: 40, span: rand(0.35, 0.8), r: rand(4, 14) * Math.max(0.6, size), gold: true });
  };

  const emit = (t: number) => {
    const unit = Math.max(0.6, Math.min(1.4, w / 1500));
    if (t > FLY[0] && t < FLY[1]) {
      const b = box(at.sleigh);
      for (let i = 0; b && i < 4; i++) {
        spark({
          x: b.x + rand(0.04, 0.5) * b.w,
          y: b.y + rand(0.72, 0.98) * b.h,
          vx: rand(-120, -20) * unit,
          vy: rand(-20, 60) * unit,
          g: 40,
          span: rand(0.6, 1.4),
          r: rand(5, 15) * unit,
          gold: Math.random() < 0.6,
        });
      }
    }
    if (t > LAND && !puffed) {
      puffed = true;
      const b = box(at.sleigh);
      for (let i = 0; b && i < 150; i++) {
        const u = rand(0.1, 1);
        spark({
          x: b.x + u * b.w,
          y: b.y + b.h * rand(0.88, 0.98),
          vx: (u - 0.5) * rand(150, 420) * unit,
          vy: rand(-330, -60) * unit,
          g: 380 * unit,
          span: rand(0.7, 1.5),
          r: rand(6, 24) * unit,
          gold: false,
        });
      }
    }
    writing(t, WRITE1, at.title1);
    writing(t, WRITE2, at.title2);
    if (t > DOOR && !burst) {
      burst = true;
      const b = box(at.room);
      for (let i = 0; b && i < 34; i++) {
        const a = rand(0, 6.28);
        const v = rand(40, 240) * unit;
        spark({
          x: b.x + b.w * rand(0.25, 0.75),
          y: b.y + b.h * rand(0.25, 0.75),
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 40,
          g: 120,
          span: rand(0.6, 1.2),
          r: rand(6, 18) * unit,
          gold: true,
        });
      }
    }
  };

  const drawSparks = (dt: number) => {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.span) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += s.g * dt;
      s.vx *= 1 - 1.4 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const k = 1 - s.life / s.span;
      const r = s.r * (0.5 + 0.5 * k);
      ctx.globalAlpha = Math.min(1, k * 1.6) * (s.gold ? 1 : 0.85);
      ctx.globalCompositeOperation = s.gold ? "lighter" : "source-over";
      if (s.gold) ctx.drawImage(gold, s.x - r, s.y - r, r * 2, r * 2);
      else ctx.drawImage(white, s.x - r / 2, s.y - r / 2, r, r);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    if (!visible) return;
    const t = start ? (now - start) / 1000 : -1;
    ctx.clearRect(0, 0, w, h);
    drawSnow(dt, t);
    if (t > LIT_FROM) drawTower(now, t);
    if (t > 0 && t < OVER) emit(t);
    drawSparks(dt);
  };

  resize();
  const sized = new ResizeObserver(resize);
  sized.observe(canvas);
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  seen.observe(canvas);
  frame = requestAnimationFrame(draw);

  return {
    /** The scene has started, and the times above count from here (or it is being skipped). */
    play(scene: boolean) {
      start = performance.now() - (scene ? 0 : OVER * 1000);
    },
    stop() {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
    },
  };
}
