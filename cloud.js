// Accounts for the website: sign up, sign in, and the person's own videos.
export const config = await fetch("cloud.json").then(r => r.json());
const KEY = "reel-lens-account";
const read = () => JSON.parse(localStorage.getItem(KEY) || "null");
const here = page => new URL(page, location.href).href.split("#")[0];
export class Problem extends Error {}
export const ready = !!config.url;

async function send(method, path, body, token, prefer) {
  let reply;
  try {
    reply = await fetch(config.url.replace(/\/$/, "") + path, {method, body: body && JSON.stringify(body),
      headers: {apikey: config.key, "Content-Type": "application/json", ...(token && {Authorization: `Bearer ${token}`}), ...(prefer && {Prefer: prefer})}});
  } catch { throw new Problem("Could not connect. Check your internet connection and try again."); }
  const text = await reply.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  if (reply.ok) return data;
  const why = data?.error_code || data?.code;
  throw Object.assign(new Problem(
    why === "invalid_credentials" ? "That email and password do not match an account." :
    why === "email_not_confirmed" ? "Confirm your email first. The link is in the message we sent you." :
    why === "weak_password" ? "Choose a longer or less common password." :
    why === "same_password" ? "That is already your password. Choose a new one." :
    why === "email_address_invalid" || why === "validation_failed" ? "Check your email address." :
    reply.status === 429 ? "Too many tries. Wait a few minutes, then try again." :
    `That did not work (error ${reply.status}). Try again in a minute.`), {status: reply.status});
}

function keep(reply) {
  const data = {email: reply.user?.email, access: reply.access_token, refresh: reply.refresh_token, until: Date.now() + reply.expires_in * 1000};
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}
export const account = read;

// Each refresh token works once, so only one tab may use it.
const token = (renew = false) => navigator.locks.request(KEY, async () => {
  const now = read();
  if (!now) throw Object.assign(new Problem("Sign in first."), {signedOut: true});
  if (!renew && now.until > Date.now() + 60_000) return now.access;
  try { return keep(await send("POST", "/auth/v1/token?grant_type=refresh_token", {refresh_token: now.refresh})).access; }
  catch (e) {
    if (e.status >= 400 && e.status < 429) { localStorage.removeItem(KEY); throw Object.assign(new Problem("You were signed out. Sign in again."), {signedOut: true}); }
    throw e;
  }
});
async function mine(method, path, body, prefer) {
  try { return await send(method, path, body, await token(), prefer); }
  catch (e) { if (e.status !== 401) throw e; return send(method, path, body, await token(true), prefer); }
}

export const signUp = (email, password) => send("POST", `/auth/v1/signup?redirect_to=${encodeURIComponent(here("account.html"))}`, {email, password});
export const signIn = async (email, password) => keep(await send("POST", "/auth/v1/token?grant_type=password", {email, password}));
export const forgot = email => send("POST", `/auth/v1/recover?redirect_to=${encodeURIComponent(here("account.html"))}`, {email});
export const newPassword = password => mine("PUT", "/auth/v1/user", {password});
export async function signOut() {
  const now = read();
  localStorage.removeItem(KEY);
  if (now) await send("POST", "/auth/v1/logout?scope=local", {}, now.access).catch(() => {});
}
export async function deleteAccount() { await mine("POST", "/rest/v1/rpc/delete_account", {}); localStorage.removeItem(KEY); }

export async function videos() {
  const all = [];
  for (;;) {
    const rows = await mine("GET", `/rest/v1/videos?select=*&deleted=is.false&order=added.desc,id.asc&limit=40&offset=${all.length}`);
    all.push(...rows);
    if (rows.length < 40) return all;
  }
}
export const removeVideo = id => mine("POST", "/rest/v1/videos?on_conflict=user_id,id", [{id, deleted: true}], "resolution=merge-duplicates,return=minimal");
export const written = v => (v.note && v.note !== v.prompt_note ? `What I want from this: ${v.note}\n\n` : "") + v.prompt + (v.short && v.source ? `\n\nFrom this video: ${v.source}` : "");

// Links in our emails come back here with the session after the #.
export async function fromEmail() {
  const data = new URLSearchParams(location.hash.slice(1));
  if (!data.has("access_token") && !data.has("error")) return "";
  history.replaceState(null, "", location.pathname);
  if (data.has("error")) throw new Problem("That link has expired or was already used. Sign in, or ask for a new one.");
  const access = data.get("access_token");
  const user = await send("GET", "/auth/v1/user", null, access);
  keep({user, access_token: access, refresh_token: data.get("refresh_token"), expires_in: +data.get("expires_in") || 3600});
  return data.get("type") || "signup";
}

/** Runs a form: one submit at a time, with problems shown under it. */
export function onSubmit(form, work) {
  const button = form.querySelector("button"), problem = form.querySelector(".bad");
  form.onsubmit = async e => {
    e.preventDefault();
    button.disabled = true; problem.textContent = "";
    try { await work(Object.fromEntries(new FormData(form))); }
    catch (e) { problem.textContent = e instanceof Problem ? e.message : "That did not work. Try again."; }
    button.disabled = false;
  };
}
