import { useEffect, useRef } from "react";

// A chest X-ray drawn as the grid of pixels a CNN reads, with a Grad-CAM
// heatmap over the region the model attends to. Procedural, no image files.

const COLS = 56;
const PAD_X = 20; // css px around the grid
const PAD_TOP = 20;
const PAD_BOTTOM = 52; // room for the legend
const HEAT_MS = 1400;

const BONE = "222,229,240";
const HEAT_STOPS = [
  [0, [190, 78, 30]],
  [0.55, [242, 166, 90]],
  [1, [255, 228, 188]],
];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const gauss = (u, w, cu, cw, su, sw) =>
  Math.exp(-(((u - cu) / su) ** 2 + ((w - cw) / sw) ** 2));
const hash = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const easeOut = (t) => 1 - Math.pow(1 - t, 4);

// Silhouette of the torso: neck at the top, shoulders, then the chest wall.
// u runs -1..1 across the image, w runs 0..1 from top to bottom.
const torsoHalf = (w) => 0.16 + 0.78 * smooth(0.03, 0.17, w);
const torso = (u, w) => {
  const half = torsoHalf(w);
  return 1 - smooth(half - 0.07, half + 0.01, Math.abs(u));
};

// Brightness of a PA chest radiograph
function radiograph(u, w) {
  const au = Math.abs(u);
  const half = torsoHalf(w);
  const body = torso(u, w);
  if (body <= 0) return 0;
  // Thin tissue at the edges of the body lets more light through
  const thickness = Math.sqrt(clamp(1 - (au / half) ** 2));

  // Air in the lungs reads dark. Apex under the clavicles, deepest at the sides.
  const lung = (cx) => {
    const ry = w < 0.5 ? 0.36 : 0.32;
    const d = ((u - cx) / 0.31) ** 2 + ((w - 0.5) / ry) ** 2;
    return 1 - smooth(0.68, 1.05, d);
  };
  const heart = 1 - smooth(0.7, 1.05, ((u - 0.13) / 0.3) ** 2 + ((w - 0.69) / 0.19) ** 2);
  const air = Math.max(lung(-0.41), lung(0.41)) * (1 - heart * 0.92);

  let v = (0.16 + 0.24 * thickness) * body;
  v *= 1 - 0.9 * air;
  // Heads of the humerus at the shoulders
  v += 0.34 * gauss(au, w, 0.86, 0.18, 0.07, 0.05) * body;
  // Vessel markings fanning out inside the lungs
  v += 0.05 * air * (0.5 + 0.5 * Math.sin(u * 31 + w * 17) * Math.sin(u * 13 - w * 37));

  // Mediastinum, spine and heart shadow
  const mediastinum = (1 - smooth(0.1, 0.17, au)) * smooth(0.05, 0.2, w);
  v = Math.max(v, 0.56 * mediastinum);
  v += 0.1 * (1 - smooth(0.035, 0.07, au)) * (0.5 + 0.5 * Math.sin(w * 88));
  v = Math.max(v, 0.6 * heart);

  // Soft tissue under the diaphragm
  v += 0.16 * smooth(0.8, 0.92, w) * body * (1 - air);

  // Posterior ribs: rise slightly from the spine, then sweep down to the sides
  const s = (au - 0.08) / 0.8;
  if (s > 0 && s < 1) {
    let rib = 0;
    for (let k = 0; k < 10; k++) {
      const ry = 0.17 + k * 0.066 - 0.05 * s + 0.2 * s * s;
      rib = Math.max(rib, Math.exp(-(((w - ry) / 0.012) ** 2)));
    }
    v += 0.22 * rib * smooth(0, 0.08, s) * (1 - smooth(0.85, 1, s));
  }

  // Clavicles
  const c = (au - 0.06) / 0.55;
  if (c > 0 && c < 1) {
    v += 0.32 * Math.exp(-(((w - (0.16 - 0.05 * c)) / 0.013) ** 2)) * (1 - smooth(0.85, 1, c));
  }

  return clamp(v) * body;
}

// Where the model looks: strongest over the upper right lung field.
function attention(u, w) {
  return clamp(
    0.95 * gauss(u, w, 0.45, 0.32, 0.13, 0.1) +
      0.55 * gauss(u, w, 0.54, 0.22, 0.08, 0.06) +
      0.5 * gauss(u, w, 0.34, 0.43, 0.09, 0.07) +
      0.3 * gauss(u, w, 0.3, 0.55, 0.08, 0.06) +
      0.4 * gauss(u, w, -0.4, 0.27, 0.1, 0.08)
  );
}

function buildField(cols, rows) {
  const field = new Float32Array(cols * rows * 2);
  const S = 3; // supersample each cell so ribs do not alias
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      let v = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const u = ((i + (sx + 0.5) / S) / cols) * 2 - 1;
          const w = (j + (sy + 0.5) / S) / rows;
          v += radiograph(u, w);
        }
      }
      v /= S * S;
      if (v > 0.02) v = clamp(v + (hash(i, j) - 0.5) * 0.06);
      const u = ((i + 0.5) / cols) * 2 - 1;
      const w = (j + 0.5) / rows;
      const k = (j * cols + i) * 2;
      field[k] = v;
      field[k + 1] = torso(u, w) > 0.5 ? attention(u, w) : 0;
    }
  }
  return field;
}

function heatColor(h) {
  for (let s = 1; s < HEAT_STOPS.length; s++) {
    const [p1, c1] = HEAT_STOPS[s];
    const [p0, c0] = HEAT_STOPS[s - 1];
    if (h <= p1) {
      const t = (h - p0) / (p1 - p0);
      return c0.map((c, n) => Math.round(c + (c1[n] - c) * t));
    }
  }
  return HEAT_STOPS[HEAT_STOPS.length - 1][1];
}

function draw(ctx, state, progress) {
  const { width, height, cols, rows, cell, ox, oy, field } = state;
  ctx.clearRect(0, 0, width, height);
  const gap = Math.max(1, Math.round(cell * 0.14));
  const size = cell - gap;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 2;
      const v = field[k];
      const h = field[k + 1];
      const x = ox + i * cell;
      const y = oy + j * cell;

      // Every pixel of the input shows faintly, so the grid reads as an image tensor
      ctx.fillStyle = `rgba(${BONE},${Math.max(0.035, Math.pow(v, 1.1)).toFixed(3)})`;
      ctx.fillRect(x, y, size, size);

      if (h > 0.05 && progress > 0) {
        // The hottest cells appear first, then the attention spreads outward
        const local = clamp((progress - (1 - h) * 0.5) / 0.5);
        const hh = h * local;
        if (hh > 0.05) {
          const [r, g, b] = heatColor(hh);
          ctx.fillStyle = `rgba(${r},${g},${b},${(0.18 + 0.7 * hh).toFixed(3)})`;
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  }
}

export default function XrayFigure({ label, caption, alt, legend, low, high }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let state = null;
    let progress = reduce ? 1 : 0;
    let raf = 0;
    let started = reduce;

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(wrap.clientWidth * dpr);
      const height = Math.round(wrap.clientHeight * dpr);
      if (!width || !height) return;
      canvas.width = width;
      canvas.height = height;

      const cell = Math.max(3, Math.floor((width - 2 * PAD_X * dpr) / COLS));
      const rows = Math.max(1, Math.floor((height - (PAD_TOP + PAD_BOTTOM) * dpr) / cell));
      const ox = Math.floor((width - COLS * cell) / 2);
      const oy = Math.round(PAD_TOP * dpr);
      const field =
        state && state.rows === rows && state.cols === COLS ? state.field : buildField(COLS, rows);
      state = { width, height, cols: COLS, rows, cell, ox, oy, field };
      draw(ctx, state, progress);
    };

    const run = () => {
      const t0 = performance.now();
      const tick = (now) => {
        progress = easeOut(clamp((now - t0) / HEAT_MS));
        if (state) draw(ctx, state, progress);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(layout);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          run();
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    if (!started) io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <figure className="w-full">
      <div
        ref={wrapRef}
        className="relative aspect-[5/6] overflow-hidden rounded-2xl border border-line bg-ink-950"
      >
        <canvas ref={canvasRef} role="img" aria-label={alt} className="absolute inset-0 size-full" />
        <span aria-hidden className="absolute left-5 top-4 font-mono text-xs text-fg-3">
          R
        </span>
        <div
          aria-hidden
          className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 font-mono text-xs text-fg-3"
        >
          <span>{legend}</span>
          <span className="flex items-center gap-2">
            {low}
            <span
              className="h-1 w-16 rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, rgb(190 78 30 / 0.35), #f2a65a 55%, #ffe4bc)",
              }}
            />
            {high}
          </span>
        </div>
      </div>
      <figcaption className="mt-3 font-mono text-xs leading-5 text-fg-3">
        <span className="text-fg-2">{label}</span>
        <span className="mx-2">·</span>
        {caption}
      </figcaption>
    </figure>
  );
}
