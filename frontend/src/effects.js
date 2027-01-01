// One listener for the whole site gives every tap its sound, and main buttons a puff of leaves.
import { play } from "./sound.js";
import { calm } from "./motion.js";

export const soundFor = (el) => {
  if (el.matches("input[type=checkbox]")) return el.checked ? "cheer" : "tap";
  if (el.matches("[aria-pressed]")) return "pick";
  if (el.matches(".menu-button")) return "open";
  if (el.matches(".btn:not(.soft)")) return "cheer";
  if (el.matches("a[href^='#']")) return "go";
  return "tap";
};

export function burst(x, y) {
  if (calm()) return;
  for (let i = 0; i < 9; i++) {
    const leaf = document.createElement("i");
    leaf.className = "petal-bit";
    leaf.style.left = `${x}px`;
    leaf.style.top = `${y}px`;
    document.body.append(leaf);
    const angle = (i / 9) * Math.PI * 2, far = 38 + (i % 3) * 16;
    leaf.animate([
      { transform: "translate(-50%, -50%) scale(.4)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far + 18}px) rotate(${angle * 90 + 140}deg) scale(1)`, opacity: 0 },
    ], { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => leaf.remove();
  }
}

export function listen() {
  document.addEventListener("click", (e) => {
    const el = e.target.closest?.("button, a[href], input[type=checkbox], summary, [role=button]");
    if (!el || el.matches(":disabled, [data-quiet]")) return;
    play(soundFor(el));
    if (el.matches(".btn:not(.soft), input[type=checkbox]:checked")) {
      const box = el.getBoundingClientRect();
      burst(e.clientX || box.x + box.width / 2, e.clientY || box.y + box.height / 2);
    }
  }, true);
}
