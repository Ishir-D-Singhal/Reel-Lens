// Email links can land here instead of on the account page.
if (/access_token=|error=/.test(location.hash)) location.replace("account.html" + location.hash);
import {config, ready, account, signUp, onSubmit} from "./cloud.js";
import {download} from "./download.js";
const $ = id => document.getElementById(id);
$("apk").href = download(location, config.apk);
$("windows").href = download(location, config.windows);
if (ready && account()) { $("enter").textContent = "Your videos"; }
$("join").hidden = !ready;
$("soon").hidden = ready;
onSubmit($("join"), async ({email, password}) => {
  await signUp(email.trim(), password);
  $("sentTo").textContent = email.trim();
  $("join").hidden = true;
  $("sent").hidden = false;
  $("sent").focus();
});
