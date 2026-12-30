// Email links can land here instead of on the account page.
if (/access_token=|error=/.test(location.hash)) location.replace("account.html" + location.hash);
import {config, ready, account, signUp, onSubmit} from "./cloud.js";
import {download} from "./download.js";
import {swap, stagger, calm} from "./ui/motion.js";
const $ = id => document.getElementById(id);
$("apk").href = download(location, config.apk);
$("windows").href = download(location, config.windows);
if (ready && account()) { $("enter").textContent = "Your reels"; }
$("join").hidden = !ready;
$("soon").hidden = ready;
onSubmit($("join"), async ({email, password}) => {
  await signUp(email.trim(), password);
  $("sentTo").textContent = email.trim();
  $("join").hidden = true;
  $("sent").hidden = false;
  $("sent").focus();
});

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
