import { useRef } from "react";
import { color } from "./ui.jsx";
import { SCALE, note } from "./sound.js";
import { beds, blooms } from "./garden.js";
import { weekly } from "./extras.js";
import { Bee } from "./Art.jsx";
import { printPoster, savePicture } from "./picture.js";

const WIDE = 132, STEP = 50, SOIL = 40;
const LEAF = "M0 0C8-20 34-24 46-14C40 6 16 12 0 0Z";
// Each subject has its own note, so a plan sounds like its mix
const TONES = ["sky", "mint", "pink", "butter", "peach", "lime", "stone"];
const TEXT = {
  en: { title: "Your plan garden", play: "♪ Play my plan", save: "Save picture", print: "Print poster", bloom: "in bloom",
    count: (n, f) => `${n} ${n === 1 ? "class" : "classes"}, ${f} in bloom. A flower means one of your colleges may give credit. Tap one to open it.`, grade: (l) => l },
  es: { title: "El jardín de tu plan", play: "♪ Escuchar mi plan", save: "Guardar imagen", print: "Imprimir póster", bloom: "en flor",
    count: (n, f) => `${n} ${n === 1 ? "clase" : "clases"}, ${f} en flor. Una flor significa que una de tus universidades puede dar créditos. Toca una para abrirla.`, grade: (l) => l.replace("Grade", "Grado") },
};

// "title" and no "onOpen" make a small garden for comparing two majors
export default function Garden({ plan, onOpen, lang = "en", title }) {
  const stems = beds(plan), w = TEXT[lang];
  const box = useRef(null);
  const most = Math.max(3, ...stems.map((s) => s.cards.length));
  const height = most * STEP + 60 + SOIL, ground = height - SOIL;
  const count = stems.reduce((n, s) => n + s.cards.length, 0);
  const flowers = stems.reduce((n, s) => n + s.cards.filter(blooms).length, 0);

  // Your plan as a tune: one note for each class, in the order you take them
  const playIt = () => {
    [...box.current.querySelectorAll(".sprout")].forEach((leaf, i) => {
      note(SCALE[Math.max(0, TONES.indexOf(leaf.dataset.tone))], i * .24, .12);
      leaf.animate?.([{ scale: "1" }, { scale: "1.35" }, { scale: "1" }], { duration: 420, delay: i * 240 });
    });
  };
  const open = (card) => onOpen && {
    role: "button", tabIndex: 0, onClick: () => onOpen(card.id),
    onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(card.id)),
  };

  return (
    <section className={`garden ${title ? "small-garden" : "poster-this"}`} lang={lang} aria-label={title ?? w.title}>
      <div className="split-head"><h2>{title ?? w.title}</h2>
        <div className="actions no-print"><button type="button" data-quiet className="btn soft small-btn" onClick={playIt}>{w.play}</button>
          {!title && <><button type="button" className="btn soft small-btn" onClick={() => savePicture(box.current)}>{w.save}</button>
            <button type="button" className="btn soft small-btn" onClick={printPoster}>{w.print}</button></>}</div></div>
      {onOpen && <p className="hint">{w.count(count, flowers)}</p>}
      {!title && flowers > 0 && <Bee />}
      <svg ref={box} viewBox={`0 0 ${stems.length * WIDE} ${height}`} style={{ maxWidth: stems.length * WIDE * 1.15 }} {...(!onOpen && { role: "img", "aria-label": `${lang === "es" ? "Clases" : "Classes"}: ${count}, ${w.bloom}: ${flowers}` })}>
        <path className="soil" d={`M4 ${ground}Q${stems.length * WIDE / 2} ${ground - 10} ${stems.length * WIDE - 4} ${ground}`} />
        {stems.map((stem, s) => {
          const x = s * WIDE + WIDE / 2, top = ground - Math.max(stem.cards.length, .6) * STEP - 14;
          return (
            <g key={stem.label}>
              <path className="stalk" pathLength="1" d={`M${x} ${ground - 5}C${x - 12} ${(ground + top) / 2} ${x + 12} ${(ground + top) / 2} ${x} ${top}`} />
              <text x={x} y={ground + 28}>{w.grade(stem.label)}</text>
              {stem.cards.map((card, i) => {
                const y = ground - 30 - i * STEP, side = i % 2 ? -1 : 1;
                return (
                  <g key={card.id} transform={`translate(${x} ${y})`}>
                    <g className="sprout" data-tone={color(card.subject).slice(2)} aria-label={onOpen ? `${card.program} ${card.name}${blooms(card) ? `, ${w.bloom}` : ""}` : undefined}
                      style={{ animationDelay: `${.5 + (s * .2) + i * .15}s` }} {...open(card)}>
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

// A jar for each year: homework and activities in one week
const FULL = 30;
export function Jars({ plan, activities }) {
  return (
    <section className="jars"><h2>Your week, in jars</h2>
      <p className="hint">Homework hours are our estimate, plus about 2 hours for each saved activity. A full jar is {FULL} hours.</p>
      <ul>{plan.years.map((y) => {
        const week = weekly(y.hours, activities);
        return (
          <li key={y.grade}>
            <div className="jar" aria-hidden="true"><i className="fill-a" style={{ height: `${Math.min(100, (week.activities / FULL) * 100)}%` }} /><i style={{ height: `${Math.min(100 - Math.min(100, (week.activities / FULL) * 100), (week.classes / FULL) * 100)}%` }} /></div>
            <strong>Grade {y.grade}</strong><span>About {week.total} hours{week.activities > 0 && ` (${week.activities} for activities)`}</span>
          </li>
        );
      })}</ul>
    </section>
  );
}
