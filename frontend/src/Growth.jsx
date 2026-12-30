import { useEffect, useRef } from "react";
import { Edge, Leaves, leaf } from "./Plants.jsx";
import { calm, gsap } from "./motion.js";

const STAGES = [
  { grades: "Grades 6 to 8", title: "Plant the seed", text: "Try clubs, find what you like and see which math class comes next. You get a shorter set of questions.", leaves: ["First club", "Algebra 1"] },
  { grades: "Grades 9 and 10", title: "Put down roots", text: "Start with one or two advanced classes that fit you. We show the hours, so a year never gets too full.", leaves: ["Honors Biology", "First AP class"] },
  { grades: "Grade 11", title: "Branch out", text: "Take the classes your major needs. For each one, see what every college on your list gives you.", leaves: ["College writing", "Calculus"] },
  { grades: "Grade 12", title: "Bloom", text: "Apply with a clear plan, a list of what you've done, and credit you can count on.", leaves: ["Applications", "College credit"] },
];
const STEM = "M260 720C250 640 278 560 262 470S248 300 266 210S262 130 260 118";
const SPOTS = [[263, 640, 200], [270, 585, -20], [268, 512, 200], [260, 440, -20], [252, 370, 200], [255, 300, -20], [264, 232, 200], [266, 180, -20]];
const PETALS = Array.from({ length: 14 }, (_, i) => leaf(260, 112, (360 / 14) * i, i % 2 ? 66 : 74, 18));

// A plant that grows as you scroll: the seed is middle school and the flower is senior year.
// Without movement, the finished plant and all four steps are simply shown.
export default function Growth() {
  const box = useRef(null);
  useEffect(() => {
    if (calm()) return undefined;
    const area = gsap.context((self) => {
      const all = self.selector;
      box.current.classList.add("moving");
      const line = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: box.current, start: "top top", end: "bottom bottom", scrub: .6 } });
      line.from(all(".g-root"), { drawSVG: "0%", duration: 1, stagger: .1 }, 0)
        .from(all(".g-stem"), { drawSVG: "0%", duration: 7.4 }, .3);
      all(".g-leaf").forEach((l, i) => line.from(l, { scale: 0, svgOrigin: `${l.dataset.x} ${l.dataset.y}`, duration: .7, ease: "back.out(1.4)" }, .9 + i * .88)
        .from(all(`.g-name-${i}`), { opacity: 0, duration: .3 }, 1.3 + i * .88));
      line.from(all(".g-petal"), { scale: 0, svgOrigin: "260 112", duration: .8, stagger: .03, ease: "back.out(1.6)" }, 7.6)
        .from(all(".g-eye"), { scale: 0, svgOrigin: "260 112", duration: .4 }, 7.6);
      all(".stage").forEach((s, i) => {
        if (i > 0) line.fromTo(s, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .35 }, i * 2.1 + .1);
        if (i < STAGES.length - 1) line.to(s, { autoAlpha: 0, y: -24, duration: .35 }, (i + 1) * 2.1 - .25);
      });
      line.to({}, { duration: .6 });
    }, box);
    return () => { box.current?.classList.remove("moving"); area.revert(); };
  }, []);
  return (
    <section className="growth" ref={box} aria-labelledby="growth-title">
      <div className="growth-view"><Leaves id="growth-leaves" /><Edge /><div className="wrap">
        <div className="growth-text">
          <h2 id="growth-title">One plan that grows with you</h2>
          <div className="stages">{STAGES.map((s) => <article key={s.title} className="stage"><span>{s.grades}</span><h3>{s.title}</h3><p>{s.text}</p></article>)}</div>
        </div>
        <svg className="growth-plant" viewBox="-30 0 580 780" aria-hidden="true">
          <ellipse className="g-halo" cx="260" cy="330" rx="250" ry="320" />
          {["M260 722C250 740 236 748 216 768", "M260 722C262 742 260 752 264 774", "M260 722C274 738 290 744 306 764"].map((d) => <path key={d} className="g-root" d={d} />)}
          <path className="g-ground" d="M40 722Q150 712 260 720T480 722" />
          <path className="g-stem" d={STEM} />
          {SPOTS.map(([x, y, way], i) => {
            const long = 128 - i * 5, l = leaf(x, y, way, long, 27), left = way > 90;
            const tip = x + (left ? -1 : 1) * (long * .94 + 10);
            return <g key={i}><g className="g-leaf" data-x={x} data-y={y}><path d={l.d} /><path className="vein" d={l.vein} /></g>
              <text className={`g-name-${i}`} x={tip} y={y - long * .34 + 4} textAnchor={left ? "end" : "start"}>{STAGES[Math.floor(i / 2)].leaves[i % 2]}</text></g>;
          })}
          {PETALS.map((p, i) => <path key={i} className="g-petal" d={p.d} />)}
          <circle className="g-eye" cx="260" cy="112" r="19" />
        </svg>
      </div></div>
    </section>
  );
}
