import type { RefObject } from "react";

// The loose bits of the Furry Friends opener (PetsHero.tsx), on one canvas:
// light snow all through, the burst of confetti and dog biscuits when the box
// pops, a glint as the candy canes meet, and on phones the snow thrown up by
// the present and each dog as they land. The times match
// PetsHero.module.css. Afterwards only a little snow carries on, and nothing
// is drawn while the hero is off screen.

type Place = RefObject<HTMLElement | null>;
type Places = Record<"box" | "heart" | "present", Place>;

type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number };
type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  drag: number;
  turn: number;
  spin: number;
  flip: number;
  life: number;
  span: number;
  size: number;
  /** A colour for confetti, or a picture */
  look: string | CanvasImageSource;
};

// Seconds into the scene
const OVER = 5;
const COLOURS = ["#ffd35a", "#fff3dc", "#1f8f57", "#ff6b57", "#ffffff"];

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function sprite(paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  paint(c.getContext("2d")!);
  return c;
}

export function startConfetti(canvas: HTMLCanvasElement, at: Places, biscuits: HTMLImageElement[], wide: boolean) {
  const ctx = canvas.getContext("2d")!;
  const puff = sprite((g) => {
    const s = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    s.addColorStop(0, "rgba(255,255,255,1)");
    s.addColorStop(0.5, "rgba(255,255,255,.7)");
    s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s;
    g.fillRect(0, 0, 64, 64);
  });
  const glint = sprite((g) => {
    g.fillStyle = "#ffe9a8";
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 ? 6 : 31;
      g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
    }
    g.fill();
  });

  const flakes: Flake[] = [];
  const bits: Bit[] = [];
  let w = 0;
  let h = 0;
  let start = 0; // when the scene began, 0 before that
  let last = performance.now();
  let frame = 0;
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
    for (let i = 0; i < (wide ? 70 : 40); i++) {
      const near = Math.pow(Math.random(), 2);
      flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + near * 3, v: 24 + near * 55, sway: rand(6, 22), phase: rand(0, 6.28) });
    }
  };

  // Where something is on the canvas, wherever the camera has got to.
  const box = (place: Place) => {
    const r = place.current?.getBoundingClientRect();
    if (!r?.width) return null;
    const c = canvas.getBoundingClientRect();
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
  };

  const add = (b: Partial<Bit> & Pick<Bit, "x" | "y" | "vx" | "vy" | "size" | "look" | "span">) => {
    if (bits.length < 320) bits.push({ g: 900, drag: 1.1, turn: rand(0, 6.28), spin: rand(-7, 7), flip: rand(0, 6.28), life: 0, ...b });
  };

  // Everything in the box comes out of the top of it, a little to each side.
  const pop = () => {
    const b = box(at.box);
    if (!b) return;
    const s = b.w / 420;
    for (let i = 0; i < 150; i++) {
      const a = rand(-0.85, 0.85);
      const v = rand(500, 1350) * s;
      add({
        x: b.x + b.w * rand(0.2, 0.8),
        y: b.y + 6,
        vx: Math.sin(a) * v,
        vy: -Math.cos(a) * v,
        g: 1150 * s,
        size: rand(5, 11) * s,
        span: rand(1.3, 2.6),
        look: COLOURS[i % COLOURS.length],
      });
    }
    for (let i = 0; i < 16; i++) {
      const a = rand(-0.8, 0.8);
      const v = rand(750, 1300) * s;
      add({
        x: b.x + b.w * rand(0.3, 0.7),
        y: b.y,
        vx: Math.sin(a) * v,
        vy: -Math.cos(a) * v,
        g: 1250 * s,
        drag: 0.5,
        spin: rand(-6, 6),
        size: rand(34, 62) * s,
        span: 2.4,
        look: biscuits[i % biscuits.length],
      });
    }
  };

  const spray = (u: number, amount: number, power: number) => {
    const b = box(at.present);
    if (!b) return;
    const s = b.w / 200;
    for (let i = 0; i < amount; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      add({
        x: b.x + b.w * (u + rand(-0.32, 0.32)),
        y: b.y + b.h * rand(0.93, 1.06),
        vx: side * rand(20, 210) * s * power,
        vy: rand(-260, -40) * s * power,
        g: 620 * s,
        size: rand(5, 17) * s,
        span: rand(0.45, 1),
        look: puff,
      });
    }
  };

  const cheer = () => {
    const b = box(at.present);
    if (!b) return;
    const s = b.w / 200;
    for (let i = 0; i < 80; i++) {
      const a = rand(-1.2, 1.2);
      const v = rand(180, 620) * s;
      add({
        x: b.x + b.w / 2,
        y: b.y + b.h * 0.02,
        vx: Math.sin(a) * v,
        vy: -Math.cos(a) * v,
        g: 620 * s,
        size: rand(4, 8) * s,
        span: rand(1.1, 2),
        look: i % 9 ? COLOURS[i % COLOURS.length] : biscuits[i % biscuits.length],
      });
    }
  };

  const meet = () => {
    const b = box(at.heart);
    if (!b) return;
    for (let i = 0; i < 16; i++) {
      const a = rand(0, 6.28);
      const v = rand(30, 190);
      add({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, spin: 1, size: rand(7, 20), span: rand(0.5, 1), look: glint });
    }
  };

  const cues: [number, () => void][] = wide
    ? [
        [2.2, pop],
        [3.95, meet],
      ]
    : [
        [0.88, () => spray(0.5, 90, 1.25)],
        [1.64, () => spray(0.05, 26, 0.7)],
        [1.82, () => spray(0.95, 26, 0.7)],
        [2.04, () => spray(0.5, 22, 0.6)],
        [2.32, cheer],
      ];

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    if (!visible) return;
    const t = start ? (now - start) / 1000 : -1;
    ctx.clearRect(0, 0, w, h);

    const count = Math.round(flakes.length * (t > OVER ? Math.max(0.4, 1 - (t - OVER) * 0.4) : 1));
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < count; i++) {
      const f = flakes[i];
      f.y += f.v * dt;
      f.phase += dt;
      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      ctx.drawImage(puff, f.x + Math.sin(f.phase) * f.sway - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    while (cues.length && t >= cues[0][0]) {
      const [when, go] = cues.shift()!;
      if (t - when < 0.5) go();
    }

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.life += dt;
      if (b.life >= b.span || b.y > h + 80) {
        bits.splice(i, 1);
        continue;
      }
      b.vy += b.g * dt;
      b.vx *= 1 - b.drag * dt;
      b.vy *= 1 - b.drag * 0.6 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      b.flip += dt * 9;
      ctx.globalAlpha = Math.min(1, ((b.span - b.life) / b.span) * 3.5);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      if (typeof b.look === "string") {
        ctx.scale(1, Math.cos(b.flip));
        ctx.fillStyle = b.look;
        ctx.fillRect(-b.size / 2, -b.size * 0.3, b.size, b.size * 0.6);
      } else ctx.drawImage(b.look, -b.size / 2, -b.size / 2, b.size, b.size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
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
