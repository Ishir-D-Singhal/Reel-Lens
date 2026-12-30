import {ready, account, signIn, signOut, forgot, newPassword, deleteAccount, videos, removeVideo, written, fromEmail, onSubmit, Problem} from "./cloud.js";
const $ = id => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const views = ["signIn", "forgot", "renew", "home", "soon"];
const go = view => { for (const v of views) $(v).hidden = v !== view; $("say").textContent = ""; document.querySelector(`#${view} input`)?.focus(); };
let current;

async function home() {
  go("home");
  $("who").textContent = account().email || "";
  $("state").textContent = "Loading your videos.";
  try {
    const all = await videos();
    $("state").textContent = all.length ? "" : "Nothing here yet. Sign in to Reel Lens on your phone or computer with this account, and your videos appear here.";
    $("videos").replaceChildren(...all.map(v => make("button", {className: "video", onclick: () => show(v)},
      v.cover ? make("img", {src: `data:image/jpeg;base64,${v.cover}`, alt: ""}) : make("i"),
      make("b", {textContent: v.title || "Untitled video"}),
      make("span", {textContent: [time(v.duration), v.author].filter(Boolean).join("  ")}),
      ...(v.note ? [make("em", {textContent: v.note})] : []))));
  } catch (e) {
    if (e.signedOut) go("signIn");
    (e.signedOut ? $("say") : $("state")).textContent = e instanceof Problem ? e.message : "Your videos could not be loaded. Refresh the page to try again.";
  }
}
function show(v) {
  current = v;
  $("dTitle").textContent = v.title || "Untitled video";
  $("dMeta").textContent = [time(v.duration), v.author].filter(Boolean).join("  ");
  $("text").textContent = written(v);
  $("watch").hidden = !/^https?:\/\//.test(v.source);
  $("watch").href = $("watch").hidden ? "" : v.source;
  $("copy").textContent = "Copy prompt";
  $("detailBad").textContent = "";
  $("detail").showModal();
}
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("text").textContent); $("copy").textContent = "Copied"; setTimeout(() => $("copy").textContent = "Copy prompt", 2500); }
  catch { getSelection().selectAllChildren($("text")); }
};
$("close").onclick = () => $("detail").close();
$("detail").onclick = e => { if (e.target === $("detail")) $("detail").close(); };
$("remove").onclick = async () => {
  if (!confirm("Remove this video from your account and your other devices? The computer that made it keeps its own copy.")) return;
  try { await removeVideo(current.id); $("detail").close(); home(); } catch (e) { $("detailBad").textContent = e.message; }
};

onSubmit($("signIn"), async ({email, password}) => { await signIn(email.trim(), password); $("signIn").reset(); await home(); });
onSubmit($("forgot"), async ({email}) => { await forgot(email.trim()); go("signIn"); $("say").textContent = "If that email has an account, a reset link is on its way."; });
onSubmit($("renew"), async ({password}) => { await newPassword(password); $("renew").reset(); await home(); });
$("toForgot").onclick = () => go("forgot");
$("toSignIn").onclick = () => go("signIn");
$("change").onclick = () => go("renew");
$("leave").onclick = async () => { await signOut(); go("signIn"); };
$("erase").onclick = () => { $("eraseForm").reset(); $("eraseDialog").showModal(); };
$("eraseNo").onclick = () => $("eraseDialog").close();
onSubmit($("eraseForm"), async ({email}) => {
  if (email.trim().toLowerCase() !== (account()?.email || "").toLowerCase()) throw new Problem("That is not the email of this account.");
  await deleteAccount();
  $("eraseDialog").close(); go("signIn");
  $("say").textContent = "Your account and its videos are deleted.";
});

if (!ready) go("soon");
else {
  let from = "", problem = "";
  try { from = await fromEmail(); } catch (e) { problem = e.message; }
  if (from === "recovery") go("renew");
  else if (account()) await home();
  else go("signIn");
  if (problem) $("say").textContent = problem;
}
