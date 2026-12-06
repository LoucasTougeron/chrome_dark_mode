// Raccourci clavier : active / désactive Noctis partout.
chrome.commands.onCommand.addListener((command) => {
  if (command !== 'toggle-enabled') return;
  chrome.storage.local.get({ enabled: true }, (data) => {
    chrome.storage.local.set({ enabled: !data.enabled });
  });
});

// Les feuilles de style hébergées sur un autre domaine sont illisibles depuis la page :
// le script de contenu demande ici leur texte pour pouvoir en recalculer les couleurs.
const MAX_CSS = 4000000;
const IMPORT_RE = /@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?\s*\)?([^;]*);/g;

async function fetchCss(url, depth) {
  if (!/^https?:/i.test(url)) throw new Error('url');
  const res = await fetch(url, { credentials: 'omit' });
  if (!res.ok) throw new Error('http');
  let css = await res.text();
  if (css.length > MAX_CSS) throw new Error('size');
  if (depth >= 3 || !css.includes('@import')) return css;

  // Les @import sont remplacés par le contenu importé.
  const imports = [...css.matchAll(IMPORT_RE)];
  const parts = await Promise.all(imports.map(async (m) => {
    try {
      const inner = await fetchCss(new URL(m[1], url).href, depth + 1);
      const media = m[2].trim();
      return media && !/layer|supports/i.test(media) ? `@media ${media}{${inner}}` : inner;
    } catch {
      return '';
    }
  }));
  let i = 0;
  css = css.replace(IMPORT_RE, () => parts[i++]);
  return css.length > MAX_CSS ? css.slice(0, MAX_CSS) : css;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'noctis-fetch' || sender.id !== chrome.runtime.id) return;
  fetchCss(String(message.url), 0)
    .then((css) => sendResponse({ ok: true, css }))
    .catch(() => sendResponse({ ok: false }));
  return true;
});
