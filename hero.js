// The phone in the hero: one reel, from sharing it to what the AI builds with it. style.css moves what is inside each scene.
import {calm} from "./ui/motion.js";
const demo = document.getElementById("demo");
const scenes = [...demo.querySelectorAll(".scene")], tabs = [...demo.querySelectorAll(".tabs button")], like = demo.querySelector(".try");
const lasts = [5200, 6000, 8000];   // how long each scene needs, in milliseconds
let timer, shown = 0, plays = 2, seen = true;

function show(n) {
  shown = n;
  scenes.forEach((s, i) => { s.classList.toggle("on", i === n); s.inert = i !== n; });
  tabs.forEach((t, i) => t.setAttribute("aria-pressed", i === n));
}
function next() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (document.hidden || !seen) return next();
    if (shown === 2 && !--plays) return;      // rests on the result
    show((shown + 1) % 3); next();
  }, lasts[shown]);
}
tabs.forEach((t, i) => t.onclick = () => { clearTimeout(timer); show(i); });
like.onclick = () => {
  clearTimeout(timer);
  like.classList.remove("auto", "go"); void like.offsetWidth; like.classList.add("go");
};
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(demo);
show(calm.matches ? 1 : 0);
if (!calm.matches) next();
