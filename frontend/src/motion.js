import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(DrawSVGPlugin, Flip, ScrollTrigger, SplitText);

// Some people get dizzy from movement and turn it off in their settings. Then we skip it all.
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, Flip, ScrollTrigger, SplitText };
