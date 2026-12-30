// On GitHub Pages the apps come from the newest release of the same repository, because the Android app is too big for the site itself.
export function download({hostname, pathname}, file) {
  if (!hostname.endsWith(".github.io")) return file;
  const user = hostname.slice(0, -".github.io".length);
  const parts = pathname.split("/").filter(p => p && !p.endsWith(".html"));
  return `https://github.com/${user}/${parts[0] || hostname}/releases/latest/download/${file.split("/").pop()}`;
}
