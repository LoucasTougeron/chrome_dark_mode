const $ = (sel) => document.querySelector(sel);

let settings = { ...NOCTIS_DEFAULTS };
let host = null;
let category = 'all';

function save(patch) {
  Object.assign(settings, patch);
  chrome.storage.local.set(patch);
  render();
}

function currentTheme() {
  return NOCTIS_THEMES.find((t) => t.id === settings.theme) || NOCTIS_THEMES[0];
}

function renderCategories() {
  const nav = $('#cats');
  nav.textContent = '';
  for (const cat of NOCTIS_CATEGORIES) {
    const button = document.createElement('button');
    button.textContent = cat.name;
    button.className = cat.id === category ? 'on' : '';
    button.addEventListener('click', () => {
      category = cat.id;
      renderCategories();
      renderGrid();
    });
    nav.appendChild(button);
  }
}

function renderGrid() {
  const grid = $('#grid');
  grid.textContent = '';
  for (const theme of NOCTIS_THEMES) {
    if (category !== 'all' && theme.cat !== category) continue;
    const card = document.createElement('button');
    card.className = 'card' + (theme.id === settings.theme ? ' on' : '');
    card.title = theme.name;
    card.style.setProperty('--t-bg', theme.bg);
    card.style.setProperty('--t-fg', theme.fg);
    card.style.setProperty('--t-accent', theme.accent);
    card.style.setProperty('--t-line', theme.line || 'transparent');

    const preview = document.createElement('span');
    preview.className = 'preview';
    const sample = document.createElement('b');
    sample.textContent = 'Aa';
    preview.append(sample, document.createElement('i'));

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = theme.name;

    card.append(preview, name);
    card.addEventListener('click', () => save({ theme: theme.id, enabled: true }));
    grid.appendChild(card);
  }
}

function render() {
  const theme = currentTheme();
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--bg', theme.bg);
  rootStyle.setProperty('--fg', theme.fg);
  rootStyle.setProperty('--accent', theme.accent);

  document.body.classList.toggle('off', !settings.enabled);
  $('#enabled').checked = settings.enabled;
  $('#themeName').textContent = settings.enabled ? theme.name : 'Désactivé';

  const site = $('#site');
  site.classList.toggle('unavailable', !host);
  $('#host').textContent = host || 'Non disponible sur cette page';
  $('#siteEnabled').checked = !!host && !settings.disabledSites.includes(host);

  for (const id of ['brightness', 'contrast', 'warmth']) {
    const input = $('#' + id);
    input.value = settings[id];
    input.nextElementSibling.textContent = settings[id] + '%';
  }

  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('on', card.title === theme.name);
  });
}

async function init() {
  settings = { ...NOCTIS_DEFAULTS, ...(await chrome.storage.local.get(NOCTIS_DEFAULTS)) };

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    if (url.protocol === 'http:' || url.protocol === 'https:') host = url.hostname;
  } catch {
    host = null;
  }

  category = 'all';
  renderCategories();
  renderGrid();
  render();
  const selected = document.querySelector('.card.on');
  if (selected) selected.scrollIntoView({ block: 'center' });

  $('#enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));

  $('#siteEnabled').addEventListener('change', (e) => {
    const sites = settings.disabledSites.filter((h) => h !== host);
    if (!e.target.checked) sites.push(host);
    save({ disabledSites: sites });
  });

  for (const id of ['brightness', 'contrast', 'warmth']) {
    $('#' + id).addEventListener('input', (e) => save({ [id]: Number(e.target.value) }));
  }

  $('#random').addEventListener('click', () => {
    const pool = NOCTIS_THEMES.filter(
      (t) => t.id !== settings.theme && (category === 'all' || t.cat === category)
    );
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    save({ theme: pick.id, enabled: true });
    const card = document.querySelector('.card.on');
    if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  $('#reset').addEventListener('click', () => {
    save({ brightness: 100, contrast: 100, warmth: 0 });
  });
}

init();
