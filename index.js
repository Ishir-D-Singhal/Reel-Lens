import {download} from "./download.js";
import {swap, stagger, calm} from "./ui/motion.js";
const $ = id => document.getElementById(id);
$("apk").href = download(location, "downloads/ReelLens.apk");
$("windows").href = download(location, "downloads/ReelLens-Windows.zip");

// The arrow on a download button becomes a tick once it is used.
for (const id of ["apk", "windows"]) {
  const mark = swap("down", "tick");
  $(id).prepend(mark);
  $(id).addEventListener("click", () => { mark.classList.add("on"); setTimeout(() => mark.classList.remove("on"), 4000); });
}
// Each list arrives one item after another, when it is scrolled into view.
if (!calm.matches) {
  const seen = new IntersectionObserver(all => { for (const e of all) if (e.isIntersecting) { seen.unobserve(e.target); stagger(e.target.children, 110); } }, {threshold: .25});
  document.querySelectorAll(".steps, .gets").forEach(e => seen.observe(e));
}
