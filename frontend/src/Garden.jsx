import { useRef } from "react";
import { color } from "./ui.jsx";
import { SCALE, note } from "./sound.js";
import { beds, blooms } from "./garden.js";

const WIDE = 132, STEP = 50, SOIL = 40;
const LEAF = "M0 0C8-20 34-24 46-14C40 6 16 12 0 0Z";

export default function Garden({ plan, onOpen }) {
  const stems = beds(plan);
  const box = useRef(null);
  const most = Math.max(3, ...stems.map((s) => s.cards.length));
  const height = most * STEP + 60 + SOIL, ground = height - SOIL;
  const count = stems.reduce((n, s) => n + s.cards.length, 0);
  const flowers = stems.reduce((n, s) => n + s.cards.filter(blooms).length, 0);

  // Your plan as a tune: one note for each class, in the order you take them
  const playIt = () => {
    [...box.current.querySelectorAll(".sprout")].forEach((leaf, i) => {
      note(SCALE[i % SCALE.length], i * .22, .12);
      leaf.animate?.([{ scale: "1" }, { scale: "1.35" }, { scale: "1" }], { duration: 420, delay: i * 220 });
    });
  };

  return (
    <section className="garden no-print" aria-label="Your plan as a garden">
      <div className="split-head"><h2>Your plan garden</h2>
        <button type="button" data-quiet className="btn soft small-btn" onClick={playIt}>♪ Play my plan</button></div>
      <p className="hint">{count} {count === 1 ? "class" : "classes"}, {flowers} in bloom. A flower means one of your colleges may give credit. Tap one to open it.</p>
      <svg ref={box} viewBox={`0 0 ${stems.length * WIDE} ${height}`} style={{ maxWidth: stems.length * WIDE * 1.15 }}>
        <path className="soil" d={`M4 ${ground}Q${stems.length * WIDE / 2} ${ground - 10} ${stems.length * WIDE - 4} ${ground}`} />
        {stems.map((stem, s) => {
          const x = s * WIDE + WIDE / 2, top = ground - Math.max(stem.cards.length, .6) * STEP - 14;
          return (
            <g key={stem.label}>
              <path className="stalk" pathLength="1" d={`M${x} ${ground - 5}C${x - 12} ${(ground + top) / 2} ${x + 12} ${(ground + top) / 2} ${x} ${top}`} />
              <text x={x} y={ground + 28}>{stem.label}</text>
              {stem.cards.map((card, i) => {
                const y = ground - 30 - i * STEP, side = i % 2 ? -1 : 1;
                return (
                  <g key={card.id} transform={`translate(${x} ${y})`}>
                    <g className="sprout" role="button" tabIndex={0} aria-label={`${card.program} ${card.name}${blooms(card) ? ", in bloom" : ""}`}
                      style={{ animationDelay: `${.5 + (s * .2) + i * .15}s` }}
                      onClick={() => onOpen(card.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(card.id))}>
                      <title>{card.program} {card.name}</title>
                      {blooms(card) ? <g transform={`translate(${side * 30} -6)`}>
                        {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} className={`petal ${color(card.subject)}`} cy="-13" rx="8.5" ry="13" transform={`rotate(${turn})`} />)}
                        <circle className="heart" r="7" /></g>
                        : <path className={`blade ${color(card.subject)}`} d={LEAF} transform={`scale(${side} 1)`} />}
                      <circle className="hit" cx={side * 28} cy="-6" r="24" />
                    </g>
                  </g>
                );
              })}
              {stem.cards.length === 0 && <path className="blade c-lime" d={LEAF} transform={`translate(${x} ${top}) rotate(-50) scale(.6)`} />}
            </g>
          );
        })}
      </svg>
    </section>
  );
}
