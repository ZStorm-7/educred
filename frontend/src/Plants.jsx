import { useEffect, useRef } from "react";
import { gsap, calm } from "./motion.js";

// Every plant is drawn by the small functions below, so no picture files are needed.
// Angles are in degrees: 0 points right and -90 points up.
const round = (n) => Math.round(n * 10) / 10;
const step = (x, y, angle, far) => [x + Math.cos((angle * Math.PI) / 180) * far, y + Math.sin((angle * Math.PI) / 180) * far];
const spot = (...p) => p.map(round).join(" ");

export function leaf(x, y, angle, long, wide = 24) {
  const tip = step(x, y, angle, long);
  return {
    d: `M${spot(x, y)}Q${spot(...step(x, y, angle - wide, long * .62))} ${spot(...tip)}Q${spot(...step(x, y, angle + wide, long * .62))} ${spot(x, y)}Z`,
    vein: `M${spot(x, y)}L${spot(...step(x, y, angle, long * .8))}`, x, y,
  };
}

// A point on a curved stem, and which way the stem points there
function along([a, b, c], t) {
  const at = (i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * b[i] + t * t * c[i];
  const turn = (i) => 2 * (1 - t) * (b[i] - a[i]) + 2 * t * (c[i] - b[i]);
  return [at(0), at(1), (Math.atan2(turn(1), turn(0)) * 180) / Math.PI];
}
const curve = ([a, b, c]) => `M${spot(...a)}Q${spot(...b)} ${spot(...c)}`;

function sprig(stem, { count = 7, long = 46, open = 48, wide = 24, tone = "a", both = false }) {
  const leaves = [];
  for (let i = 0; i < count; i++) {
    const [x, y, way] = along(stem, .18 + (.76 * i) / count);
    const size = long * (1 - (.45 * i) / count);
    if (both || i % 2 === 0) leaves.push(leaf(x, y, way - open, size, wide));
    if (both || i % 2 === 1) leaves.push(leaf(x, y, way + open, size, wide));
  }
  const [x, y, way] = along(stem, 1);
  leaves.push(leaf(x, y, way, long * .6, wide));
  return { stem: curve(stem), leaves, tone };
}

const fern = (stem, long = 40, count = 15, tone = "b") => {
  const leaves = [];
  for (let i = 0; i < count; i++) {
    const t = .14 + (.84 * i) / count;
    const [x, y, way] = along(stem, t);
    const size = long * Math.sin(Math.PI * (.22 + .74 * t));
    leaves.push(leaf(x, y, way - 62, size, 15), leaf(x, y, way + 62, size, 15));
  }
  return { stem: curve(stem), leaves, tone };
};

const grass = (x, y, blades) => blades.map(([lean, tall]) => ({ stem: curve([[x, y], [x + lean * .2, y - tall * .7], [x + lean, y - tall]]), leaves: [], tone: "a" }));

function daisy(stem, size = 26, petals = 11, more = {}) {
  const [x, y] = stem[2];
  const plant = sprig(stem, { count: 4, long: 34, tone: "c", ...more });
  plant.leaves.pop();
  plant.petals = Array.from({ length: petals }, (_, i) => leaf(x, y, (360 / petals) * i, size, 20));
  plant.eye = [x, y, size * .28];
  return plant;
}

function bells(stem, count = 5) {
  const plant = sprig(stem, { count: 3, long: 40, tone: "b" });
  plant.leaves.pop();
  plant.petals = [];
  for (let i = 0; i < count; i++) {
    const [x, y] = along(stem, .6 + (.4 * i) / (count - 1));
    const side = i % 2 ? 1 : -1;
    const size = 24 - i * 2;
    [-24, 0, 24].forEach((a) => plant.petals.push(leaf(x + side * 3, y, 90 - side * 50 + a, size, 18)));
  }
  return plant;
}

function lace(stem, size = 44) {
  const [x, y, way] = along(stem, 1);
  const plant = sprig(stem, { count: 4, long: 30, wide: 14, tone: "a" });
  plant.leaves.pop();
  plant.rays = [-52, -35, -18, 0, 18, 35, 52].map((a) => { const [u, v] = step(x, y, way + a, size * (1 - Math.abs(a) / 260)); return [x, y, u, v]; });
  return plant;
}

const SIDE = [
  fern([[40, 770], [20, 520], [96, 300]], 62, 17, "b"),
  sprig([[10, 770], [-30, 420], [48, 120]], { count: 11, long: 62, open: 42, tone: "a" }),
  bells([[120, 770], [150, 600], [128, 420]]),
  daisy([[78, 770], [130, 480], [92, 236]], 34, 13, { count: 5, long: 40 }),
  fern([[170, 780], [176, 660], [236, 560]], 40, 13, "c"),
  lace([[60, 770], [170, 560], [190, 372]], 52),
  sprig([[140, 780], [210, 700], [286, 640]], { count: 7, long: 48, wide: 28, tone: "c" }),
  daisy([[200, 780], [240, 720], [226, 640]], 24, 11, { count: 2, long: 28 }),
  ...grass(110, 780, [[-60, 210], [30, 260], [90, 190], [140, 130]]),
  ...grass(250, 780, [[-30, 110], [24, 140], [70, 96], [110, 60]]),
];

const EDGE = Array.from({ length: 17 }, (_, i) => {
  const x = 40 + i * 95, tilt = ((i * 37) % 60) - 30, tall = 92 + ((i * 53) % 58);
  const stem = [[x, 186], [x + tilt * .3, 186 - tall * .6], [x + tilt, 186 - tall]];
  return [() => fern(stem, 28, 12, "b"), () => daisy(stem, 19, 11, { count: 3, long: 26 }), () => sprig(stem, { count: 7, long: 32, tone: "a" }),
    () => lace(stem, 30), () => sprig(stem, { count: 5, long: 38, wide: 32, tone: "c" })][i % 5]();
}).concat(Array.from({ length: 16 }, (_, i) => grass(88 + i * 95, 188, [[-18, 60 + (i % 3) * 12], [8, 84 - (i % 4) * 8], [30, 50]])).flat());

export function Plant({ plant }) {
  return (
    <g className={`plant tone-${plant.tone}`}>
      <path className="stem" d={plant.stem} />
      {plant.leaves.map((l, i) => <g key={i} className="leaf" data-x={l.x} data-y={l.y}><path d={l.d} /><path className="vein" d={l.vein} /></g>)}
      {plant.petals?.map((l, i) => <g key={`p${i}`} className="leaf petal" data-x={l.x} data-y={l.y}><path d={l.d} /></g>)}
      {plant.eye && <circle className="eye" cx={plant.eye[0]} cy={plant.eye[1]} r={plant.eye[2]} />}
      {plant.rays?.map(([x, y, u, v], i) => <g key={`r${i}`} className="leaf" data-x={x} data-y={y}><path className="ray" d={`M${spot(x, y)}L${spot(u, v)}`} /><circle className="bud" cx={round(u)} cy={round(v)} r="6" /></g>)}
    </g>
  );
}

// Stems draw themselves first, then each leaf opens from where it joins the stem
export function grow(box, timeline = gsap.timeline()) {
  const stems = box.querySelectorAll(".stem"), leaves = box.querySelectorAll(".leaf"), eyes = box.querySelectorAll(".eye");
  timeline.from(stems, { drawSVG: "0%", duration: 1.3, ease: "power2.out", stagger: .05 }, 0);
  leaves.forEach((l, i) => timeline.from(l, { scale: 0, svgOrigin: `${l.dataset.x} ${l.dataset.y}`, duration: .6, ease: "back.out(1.5)" }, .35 + (i % 40) * .025));
  timeline.from(eyes, { scale: 0, transformOrigin: "center", duration: .4 }, 1.2);
  return timeline;
}

// The same drawing on the left and, flipped, on the right
export function Sides({ quiet = false }) {
  const box = useRef(null);
  useEffect(() => {
    if (quiet || calm()) return undefined;
    const area = gsap.context(() => {
      box.current.querySelectorAll("svg").forEach((svg) => grow(svg));
      // The plants lean a little toward the mouse
      const lean = [...box.current.querySelectorAll(".plant")].map((p, i) => [gsap.quickTo(p, "rotation", { duration: 1.2, ease: "power2.out" }), .6 + (i % 4) * .4]);
      gsap.set(box.current.querySelectorAll(".plant"), { transformOrigin: "50% 100%" });
      const move = (e) => lean.forEach(([to, much], i) => to(((e.clientX / window.innerWidth) * 2 - 1) * much * (i >= lean.length / 2 ? -1 : 1)));
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    }, box);
    return () => area.revert();
  }, [quiet]);
  return (
    <div className={`sides ${quiet ? "quiet-sides" : ""}`} aria-hidden="true" ref={box}>
      {["left", "right"].map((side) => <svg key={side} className={side} viewBox="0 0 320 770" preserveAspectRatio="xMinYMax meet">{SIDE.map((p, i) => <Plant key={i} plant={p} />)}</svg>)}
    </div>
  );
}

// The strip of meadow grows when it scrolls into view
export function Edge() {
  const box = useRef(null);
  useEffect(() => {
    if (calm() || !window.IntersectionObserver) return undefined;
    let watch;
    const area = gsap.context(() => {
      const growing = grow(box.current, gsap.timeline({ paused: true }));
      watch = new IntersectionObserver(([seen]) => { if (seen.isIntersecting) { growing.play(); watch.disconnect(); } });
      watch.observe(box.current);
    }, box);
    return () => { watch.disconnect(); area.revert(); };
  }, []);
  return <svg ref={box} className="edge" viewBox="0 -22 1600 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g className="breeze">{EDGE.map((p, i) => <Plant key={i} plant={p} />)}</g></svg>;
}

// A few seeds drifting up on the breeze
export const Seeds = () => <div className="seeds" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>;

// A repeating drawing of loose sprigs, ferns and flowers. It sits behind the page, so it's kept faint.
const LOOSE = [
  fern([[70, 230], [40, 150], [96, 60]], 40, 13, "b"),
  sprig([[300, 170], [330, 90], [420, 60]], { count: 7, long: 44, tone: "a" }),
  daisy([[560, 260], [600, 180], [566, 96]], 28, 12, { count: 3, long: 34 }),
  lace([[215, 420], [250, 340], [214, 268]], 40),
  sprig([[400, 430], [370, 340], [440, 260]], { count: 6, long: 48, wide: 32, tone: "c" }),
  bells([[60, 560], [120, 470], [84, 370]]),
  fern([[620, 560], [560, 480], [610, 370]], 38, 13, "b"),
  daisy([[290, 640], [250, 580], [320, 520]], 24, 11, { count: 2, long: 28 }),
  sprig([[450, 640], [510, 590], [500, 500]], { count: 6, long: 38, tone: "a" }),
];
export const Leaves = ({ id }) => (
  <svg className="leaves" aria-hidden="true">
    <defs><pattern id={id} width="680" height="680" patternUnits="userSpaceOnUse">{LOOSE.map((p, i) => <Plant key={i} plant={p} />)}</pattern></defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

// The background of every page: soft light, then the faint drawing. It stays still while the page scrolls.
export const Scenery = () => <div className="scenery" aria-hidden="true"><Leaves id="page-leaves" /></div>;
