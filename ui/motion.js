// Movement shared by the PC app and the website. Nothing waits for an animation, and all of it stays still for people who ask for less motion.
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
const OUT = "cubic-bezier(.2,.8,.2,1)";
const html = text => { const t = document.createElement("template"); t.innerHTML = text; return t.content.firstElementChild; };
const paths = {
  copy: '<rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5 15V7a3 3 0 0 1 3-3h7"/>',
  tick: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  down: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;

/** Icon swap: two symbols in one place. Add or remove the class "on" to blur from one to the other. */
export const swap = (first, second) => html(`<span class="swap">${icon(first)}${icon(second)}</span>`);

/** Edge glow while something is loading. */
let edge;
export function glow(on) {
  if (!edge) document.body.append(edge = html('<div class="edge"></div>'));
  edge.classList.toggle("on", on);
}

/** Text morphing: the old words slide out while the new ones slide in over them. */
export function morph(box, text) {
  if (box.dataset.text === text) return;
  const first = box.dataset.text === undefined;
  box.dataset.text = text;
  const old = [...box.children], next = Object.assign(document.createElement("span"), {textContent: text});
  box.classList.add("morph");
  box.append(next);
  if (first || calm.matches) { old.forEach(e => e.remove()); return; }
  next.animate([{transform: "translateY(90%)", opacity: 0, filter: "blur(3px)"}, {}], {duration: 380, easing: OUT});
  for (const e of old) {
    e.ariaHidden = "true";
    e.animate([{}, {transform: "translateY(-90%)", opacity: 0, filter: "blur(3px)"}], {duration: 300, easing: "ease-in", fill: "forwards"});
    setTimeout(() => e.remove(), 300);
  }
}

/** Odometer: digits roll up or down to the new number. */
export function odometer(box, number) {
  const text = String(number);
  if (box.dataset.number === text) return;
  box.dataset.number = text;
  if (!document.getElementById("rollblur")) document.body.append(html('<svg class="nowhere" width="0" height="0" aria-hidden="true"><filter id="rollblur"><feGaussianBlur stdDeviation="0 3"/></filter></svg>'));
  box.classList.add("odo");
  box.role = "img"; box.ariaLabel = text;
  while (box.children.length > text.length) box.firstChild.remove();
  while (box.children.length < text.length) box.prepend(html(`<span><b>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<span>${n}</span>`).join("")}</b></span>`));
  box.offsetWidth;                 // new digits start from zero
  [...text].forEach((digit, i) => {
    const reel = box.children[i].firstChild, to = `translateY(${-digit * 1.2}em)`;
    if (reel.style.transform === to) return;
    reel.style.transform = to;
    reel.classList.remove("roll"); reel.offsetWidth; reel.classList.add("roll");
  });
}

/** Ring to checkbox. set("wait" | "work" | "done" | "fail") */
export function ring() {
  const e = html('<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="track" cx="20" cy="20" r="17"/><circle class="arc" cx="20" cy="20" r="17" pathLength="100"/><circle class="disc" cx="20" cy="20" r="19"/><path class="tick" pathLength="1" d="m12.500 20.500 5.500 5.500 10-11.500"/><path class="cross" pathLength="1" d="M20 12v10m0 6v.1"/></svg>');
  e.set = state => e.setAttribute("class", `ring ${state}`);
  return e;
}

/** Squash and stretch, for something that lands or has just arrived. */
export const squash = e => calm.matches || e.animate([{transform: "scale(1)"}, {transform: "scale(1.08,.86)", offset: .25}, {transform: "scale(.95,1.07)", offset: .55}, {transform: "scale(1.02,.98)", offset: .8}, {transform: "scale(1)"}], {duration: 520, easing: "ease-out"});

/** Staggered: a group arrives one after another. */
export function stagger(items, step = 45) {
  if (calm.matches) return;
  [...items].slice(0, 24).forEach((e, i) => e.animate([{opacity: 0, transform: `translateY(34px) rotate(${i % 2 ? 2 : -2}deg) scale(.94)`}, {opacity: 1, transform: "none"}], {duration: 520, delay: i * step, easing: OUT, fill: "backwards"}));
}

/** Arc path: a small reel flies in a curve, stretched along its way, and the place it lands gives a little. */
export function fly(from, to) {
  if (calm.matches || !from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const [x1, y1, x2, y2] = [a.x + a.width / 2, a.y + a.height / 2, b.x + Math.min(b.width / 2, 60), b.y + Math.min(b.height / 2, 60)];
  const chip = html('<div class="chip"><b><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></b></div>');
  chip.style.offsetPath = `path("M ${x1} ${y1} Q ${(x1 + x2) / 2 + 80} ${Math.min(y1, y2) - 170} ${x2} ${y2}")`;
  chip.style.offsetRotate = "0deg";
  document.body.append(chip);
  chip.animate([{offsetDistance: "0%"}, {offsetDistance: "100%"}], {duration: 760, easing: "cubic-bezier(.45,.05,.6,1)", fill: "forwards"});
  chip.firstChild.animate([{transform: "scale(.2)"}, {transform: "scale(1.25,.78)", offset: .14}, {transform: "scale(.8,1.3)", offset: .4}, {transform: "scale(.86,1.2) rotate(14deg)", offset: .8}, {transform: "scale(1.45,.5)"}], {duration: 760, fill: "forwards"});
  setTimeout(() => { chip.remove(); if (to.isConnected) squash(to); }, 760);
}

/** Genie: a closing window is cut into thin strips, and each one is pulled into the target. */
export function genie(dialog, target) {
  const s = dialog.getBoundingClientRect(), top = dialog.scrollTop, sheet = dialog.firstElementChild;
  const t = target?.getBoundingClientRect();
  if (calm.matches || !t || !t.width || t.bottom < 0 || t.top > innerHeight) { dialog.close(); return; }
  // What is scrolled out of view is replaced by empty space, so the copies stay light.
  const copy = sheet.cloneNode(true);
  [...sheet.children].forEach((e, i) => {
    const r = e.getBoundingClientRect();
    if (r.bottom < s.top || r.top > s.bottom) { const gap = document.createElement("div"); gap.style.height = `${r.height}px`; copy.children[i].replaceWith(gap); }
  });
  copy.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
  copy.style.cssText = `width:${sheet.clientWidth}px;position:absolute;left:0`;
  dialog.close();
  const layer = html('<div class="genie" aria-hidden="true" inert></div>'), N = 36, F = 22, h = s.height / N;
  const clamp = v => Math.min(1, Math.max(0, v)), smooth = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  const far = Math.max(Math.abs(s.top - t.top), Math.abs(s.bottom - t.bottom), 1), middle = t.top + t.height / 2;
  const edgeAt = (v, time) => {
    const from = s.top + v * s.height, to = t.top + v * t.height;
    const near = 1 - clamp(Math.abs(from - middle) / far);                              // strips near the target leave first
    const y = mix(from, to, smooth(clamp((time - .12 - .22 * (1 - near)) / .62)));
    const pull = smooth(clamp(1 - Math.abs(y - middle) / (far * 1.1))) * smooth(clamp(time / .42));
    const done = smooth(clamp((time - .55) / .45)), f = Math.max(pull, done);
    return {y, x: mix(s.left, t.left, f), w: mix(s.width, t.width, f)};
  };
  document.body.append(layer);
  for (let i = 0; i < N; i++) {
    const strip = document.createElement("div"), inside = i ? copy.cloneNode(true) : copy;
    inside.style.top = `${-i * h - top}px`;
    strip.style.width = `${s.width}px`; strip.style.height = `${h + 1}px`;
    strip.append(inside);
    layer.append(strip);
    strip.animate(Array.from({length: F + 1}, (_, k) => {
      const a = edgeAt(i / N, k / F), b = edgeAt((i + 1) / N, k / F);
      return {transform: `translate(${a.x}px,${a.y}px) scale(${(a.w + b.w) / 2 / s.width},${Math.max(.01, (b.y - a.y) / h)})`, opacity: k > F - 3 ? (F - k) / 3 : 1};
    }), {duration: 560, fill: "both"});
  }
  setTimeout(() => { layer.remove(); if (target.isConnected) squash(target); }, 560);
}

/** Icon to search bar. Calls found(words) as the person types. */
export function finder(box, label, found) {
  const button = html(`<button type="button" aria-label="${label}" aria-expanded="false"></button>`), input = html(`<input type="text" aria-label="${label}" placeholder="${label}" tabindex="-1" autocomplete="off" spellcheck="false">`), both = swap("search", "close");
  button.append(both);
  box.classList.add("find");
  box.append(button, input);
  const open = on => {
    box.classList.toggle("on", on); both.classList.toggle("on", on);
    button.ariaExpanded = on; button.ariaLabel = on ? "Close search" : label;
    input.tabIndex = on ? 0 : -1;
    if (on) input.focus();
    else if (input.value) { input.value = ""; found(""); }
  };
  button.onclick = () => open(!box.classList.contains("on"));
  input.oninput = () => found(input.value.trim().toLowerCase());
  input.onkeydown = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); open(false); button.focus(); } };
  input.onblur = () => { if (!input.value) open(false); };
  button.onpointerdown = e => e.preventDefault();       // keeps the blur above from closing it twice
}

/** A copy button: its icon becomes a tick and its words change, then both go back. */
export function copyButton(button, words, text) {
  const mark = swap("copy", "tick"), label = document.createElement("span");
  button.replaceChildren(mark, label);
  morph(label, words);
  let timer;
  button.onclick = async () => {
    const value = await text();
    try { await navigator.clipboard.writeText(value); } catch { prompt("Copy this:", value); return; }
    mark.classList.add("on"); morph(label, "Copied");
    clearTimeout(timer);
    timer = setTimeout(() => { mark.classList.remove("on"); morph(label, words); }, 2400);
  };
}

/** Asks before something is removed. act() does it, and may throw an Error whose message is shown. */
export function ask({title, text, yes, act}) {
  const e = html('<dialog class="small ask" aria-labelledby="askTitle" aria-describedby="askText"><div class="sheet"><h2 id="askTitle"></h2><p id="askText"></p><p class="bad" role="alert"></p><div class="choice"><button type="button" autofocus>Keep it</button><button type="button" class="solid"></button></div></div></dialog>');
  const [keep, go] = e.querySelectorAll("button"), bad = e.querySelector(".bad");
  e.querySelector("h2").textContent = title;
  e.querySelector("#askText").textContent = text;
  go.textContent = yes;
  keep.onclick = () => e.close();
  e.onclick = x => { if (x.target === e && !go.disabled) e.close(); };
  e.oncancel = x => { if (go.disabled) x.preventDefault(); };
  e.onclose = () => e.remove();
  go.onclick = async () => {
    go.disabled = keep.disabled = true; bad.textContent = "";
    try { await act(); e.close(); }
    catch (x) { bad.textContent = x.message; go.disabled = keep.disabled = false; }
  };
  document.body.append(e);
  e.showModal();
}

/** A reel tile. cover is a picture address or "". */
export function tile({title, time, by, note, cover}) {
  const e = html('<button class="tile"><i><small></small></i><b></b><span></span></button>');
  if (cover) e.querySelector("i").style.backgroundImage = `url("${cover}")`;
  e.querySelector("small").textContent = time;
  e.querySelector("b").textContent = title;
  if (by) e.querySelector("span").textContent = by; else e.querySelector("span").remove();
  if (note) e.append(Object.assign(document.createElement("em"), {textContent: `For: ${note}`}));
  return e;
}
export const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
