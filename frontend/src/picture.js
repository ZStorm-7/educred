// Saves the garden as a picture. It shows flowers and grade names only: no scores, no names.
const LOOK = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "font-family", "font-size", "text-anchor"];

export function savePicture(svg) {
  const copy = svg.cloneNode(true);
  const from = svg.querySelectorAll("*"), to = copy.querySelectorAll("*");
  from.forEach((el, i) => { const s = getComputedStyle(el); to[i].setAttribute("style", LOOK.map((k) => `${k}:${s.getPropertyValue(k)}`).join(";")); to[i].removeAttribute("class"); });
  const { width, height } = svg.viewBox.baseVal;
  copy.setAttribute("width", width * 2);
  copy.setAttribute("height", height * 2);
  copy.removeAttribute("style");
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width * 2;
    canvas.height = height * 2;
    const draw = canvas.getContext("2d");
    draw.fillStyle = "#fffef8";
    draw.fillRect(0, 0, canvas.width, canvas.height);
    draw.drawImage(image, 0, 0);
    const link = document.createElement("a");
    link.download = "my-plan-garden.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

export function printPoster() {
  document.body.classList.add("poster");
  window.addEventListener("afterprint", () => document.body.classList.remove("poster"), { once: true });
  window.print();
}
