import {ready, account, signIn, signOut, forgot, newPassword, deleteAccount, videos, removeVideo, written, fromEmail, onSubmit, Problem} from "./cloud.js";
import {glow, odometer, stagger, genie, finder, copyButton, tile, clock} from "./ui/motion.js";
const $ = id => document.getElementById(id);
const views = ["signIn", "forgot", "renew", "home", "soon"];
const go = view => { for (const v of views) $(v).hidden = v !== view; $("say").textContent = ""; document.querySelector(`#${view} input`)?.focus(); };
let current, tiles = [];

async function home() {
  go("home");
  $("who").textContent = account().email || "";
  $("state").textContent = "Loading your reels.";
  glow(true);
  try {
    const all = await videos();
    $("state").textContent = all.length ? "" : "Nothing here yet. Sign in to Reel Lens on your phone or computer with this account, and your reels appear here.";
    tiles = all.map(v => {
      const e = tile({title: v.title || "Untitled video", time: clock(v.duration), by: v.author, note: v.note, cover: v.cover ? `data:image/jpeg;base64,${v.cover}` : ""});
      e.onclick = () => show(v, e);
      e.words = `${v.title} ${v.author} ${v.note}`.toLowerCase();
      return e;
    });
    $("videos").replaceChildren(...tiles);
    $("find").hidden = !all.length;
    odometer($("count"), all.length);
    stagger(tiles);
  } catch (e) {
    if (e.signedOut) go("signIn");
    (e.signedOut ? $("say") : $("state")).textContent = e instanceof Problem ? e.message : "Your reels could not be loaded. Refresh the page to try again.";
  }
  glow(false);
}
function show(v, from) {
  current = {...v, from};
  $("dTitle").textContent = v.title || "Untitled video";
  $("dMeta").textContent = [clock(v.duration), v.author].filter(Boolean).join("  ");
  $("text").textContent = written(v);
  $("watch").hidden = !/^https?:\/\//.test(v.source);
  $("watch").href = $("watch").hidden ? "" : v.source;
  $("detailBad").textContent = "";
  $("detail").showModal();
}
copyButton($("copy"), "Copy prompt", () => $("text").textContent);
finder($("find"), "Search your reels", words => {
  const shown = tiles.filter(e => { e.hidden = !words.split(/\s+/).every(w => e.words.includes(w)); return !e.hidden; });
  odometer($("count"), shown.length);
  $("state").textContent = shown.length ? "" : "No reels match that.";
});
const away = () => $("detail").open && genie($("detail"), current.from.firstChild);
$("close").onclick = away;
$("detail").oncancel = e => { e.preventDefault(); away(); };
$("detail").onclick = e => { if (e.target === $("detail")) away(); };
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
