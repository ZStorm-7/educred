import { dollars, number, shortName } from "./profile.js";
import { useCost } from "./api.js";
import { yearCost } from "./insights.js";
import { worth } from "./Cost.jsx";

const TEXT = {
  en: { title: "For your family", lead: "The plan in plain words: time and money.", time: "Time", money: "Money", print: "Print", classes: (n) => (n === 1 ? "1 college-level class is in the plan." : `${n} college-level classes are in the plan.`),
    hours: (h) => `The busiest year needs about ${h} hours of homework a week. That's our estimate.`, credit: (n, c) => `At ${c}, the plan could earn about ${n} semester credits.`,
    worth: (v) => `Paid one by one, those credits would cost about ${v}. You only save this if they let you finish early or pay for fewer classes.`,
    year: "One year of college, before most financial aid", none: "Add colleges to see prices.", unknown: "not reported", confirm: "These are estimates. Confirm credit and prices with each college." },
  es: { title: "Para tu familia", lead: "El plan en palabras sencillas: tiempo y dinero.", time: "Tiempo", money: "Dinero", print: "Imprimir", classes: (n) => (n === 1 ? "El plan tiene 1 clase de nivel universitario." : `El plan tiene ${n} clases de nivel universitario.`),
    hours: (h) => `El año más ocupado necesita unas ${h} horas de tarea por semana. Es nuestro cálculo.`, credit: (n, c) => `En ${c}, el plan podría dar unos ${n} créditos semestrales.`,
    worth: (v) => `Pagados uno por uno, esos créditos costarían unos ${v}. Solo se ahorra si permiten terminar antes o pagar menos clases.`,
    year: "Un año de universidad, antes de la mayoría de la ayuda económica", none: "Añade universidades para ver precios.", unknown: "no se publica", confirm: "Son cálculos aproximados. Confirma créditos y precios con cada universidad." },
};

export default function Family({ profile, plan }) {
  const cost = useCost(profile), lang = profile.lang === "es" ? "es" : "en", w = TEXT[lang];
  const count = plan.ib.length + plan.years.reduce((n, y) => n + y.classes.length, 0);
  const hours = Math.max(0, ...plan.years.map((y) => y.hours));
  const best = [...plan.totals].sort((a, b) => b.semester - a.semester)[0];
  const college = best && cost.data?.colleges.find((c) => c.id === best.id);
  const value = college && worth(college, best.useful, profile).value;
  return (
    <div lang={lang}>
      <div className="page-head"><div><h1>{w.title}</h1><p className="lead">{w.lead}</p></div>
        <button type="button" className="btn no-print" onClick={() => window.print()}>{w.print}</button></div>
      <section><h2>{w.time}</h2><p className="big">{w.classes(count)}</p><p>{w.hours(hours)}</p></section>
      <section><h2>{w.money}</h2>
        {best && best.semester > 0 && <p className="big">{w.credit(number(best.semester), best.short)}</p>}
        {value > 0 && <p>{w.worth(dollars(value))}</p>}
        <h3>{w.year}</h3>
        {cost.data?.colleges.length ? <ul className="plain">{cost.data.colleges.map((c) => { const y = yearCost(c, profile); return <li key={c.id}><strong>{shortName(c.name)}</strong>{y.total == null ? w.unknown : dollars(y.total)}</li>; })}</ul>
          : <p>{w.none}</p>}
        <p className="hint">{w.confirm}</p></section>
    </div>
  );
}
