// Catalogue des thèmes, partagé entre la page (content.js) et le popup.
// bg = couleur du "papier", fg = couleur de l'"encre", accent = touche de couleur.
// line (optionnel) = couleur des lignes et bordures ; mono = toutes les couleurs vives
// du site (liens, boutons…) prennent la teinte de l'accent.
const NOCTIS_CATEGORIES = [
  { id: 'all', name: 'Tous' },
  { id: 'sombre', name: 'Sombres' },
  { id: 'doux', name: 'Doux' },
  { id: 'clair', name: 'Clairs' },
  { id: 'boss', name: 'Boss Lady 👑' },
  { id: 'neon', name: 'Néon' }
];

const NOCTIS_THEMES = [
  // --- Sombres ---
  { id: 'minuit', name: 'Minuit', cat: 'sombre', bg: '#121212', fg: '#e4e4e4', accent: '#8ab4f8' },
  { id: 'oled', name: 'Noir OLED', cat: 'sombre', bg: '#000000', fg: '#d6d6d6', accent: '#ffffff' },
  { id: 'ardoise', name: 'Ardoise', cat: 'sombre', bg: '#1e2227', fg: '#d7dae0', accent: '#61afef' },
  { id: 'graphite', name: 'Graphite', cat: 'sombre', bg: '#2a2d32', fg: '#c9ccd1', accent: '#9aa5b1' },
  { id: 'dracula', name: 'Dracula', cat: 'sombre', bg: '#282a36', fg: '#f8f8f2', accent: '#bd93f9' },
  { id: 'nord', name: 'Nord', cat: 'sombre', bg: '#2e3440', fg: '#d8dee9', accent: '#88c0d0' },
  { id: 'tokyo', name: 'Tokyo Night', cat: 'sombre', bg: '#1a1b26', fg: '#c0caf5', accent: '#7aa2f7' },
  { id: 'gruvbox', name: 'Gruvbox', cat: 'sombre', bg: '#282828', fg: '#ebdbb2', accent: '#fabd2f' },
  { id: 'solarized-dark', name: 'Solarized sombre', cat: 'sombre', bg: '#002b36', fg: '#93a1a1', accent: '#2aa198' },
  { id: 'monokai', name: 'Monokai', cat: 'sombre', bg: '#272822', fg: '#f8f8f2', accent: '#a6e22e' },
  { id: 'mocha', name: 'Mocha', cat: 'sombre', bg: '#1e1e2e', fg: '#cdd6f4', accent: '#f5c2e7' },
  { id: 'onedark', name: 'One Dark', cat: 'sombre', bg: '#282c34', fg: '#abb2bf', accent: '#c678dd' },

  // --- Doux pour les yeux ---
  { id: 'sepia', name: 'Sépia', cat: 'doux', bg: '#f4ecd8', fg: '#5b4636', accent: '#a0522d' },
  { id: 'creme', name: 'Papier crème', cat: 'doux', bg: '#faf6ec', fg: '#3b3a36', accent: '#c9a227' },
  { id: 'sable', name: 'Sable', cat: 'doux', bg: '#ede3d0', fg: '#4a4033', accent: '#b8894d' },
  { id: 'brume', name: 'Brume', cat: 'doux', bg: '#e6e9ed', fg: '#343a40', accent: '#6c8ebf' },
  { id: 'menthe', name: 'Menthe', cat: 'doux', bg: '#e6f2ea', fg: '#2c4a3e', accent: '#3fa37a' },
  { id: 'solarized-light', name: 'Solarized clair', cat: 'doux', bg: '#fdf6e3', fg: '#586e75', accent: '#268bd2' },
  { id: 'bougie', name: 'Lueur de bougie', cat: 'doux', bg: '#1c1612', fg: '#e6cfa8', accent: '#ffb347' },
  { id: 'foret', name: 'Forêt', cat: 'doux', bg: '#14201a', fg: '#c8dcc8', accent: '#7fc98f' },
  { id: 'ocean', name: 'Océan profond', cat: 'doux', bg: '#0d1b2a', fg: '#cfe3f5', accent: '#4cc9f0' },
  { id: 'crepuscule', name: 'Crépuscule', cat: 'doux', bg: '#23212e', fg: '#d5cfe6', accent: '#a79ad6' },

  // --- Clairs & graphiques ---
  { id: 'ligne-rouge', name: 'Ligne rouge', cat: 'clair', bg: '#ffffff', fg: '#1a1a1a', accent: '#e10600', line: '#e10600', mono: true },
  { id: 'ligne-bleue', name: 'Ligne bleue', cat: 'clair', bg: '#ffffff', fg: '#14213d', accent: '#1d4ed8', line: '#1d4ed8', mono: true },
  { id: 'cerise', name: 'Cerise', cat: 'clair', bg: '#fff7f7', fg: '#2b1215', accent: '#c1121f', line: '#f08080', mono: true },
  { id: 'encre', name: 'Encre', cat: 'clair', bg: '#ffffff', fg: '#000000', accent: '#000000', line: '#000000' },

  // --- Boss Lady ---
  { id: 'bosslady', name: 'Boss Lady', cat: 'boss', bg: '#16070f', fg: '#ffd3e8', accent: '#ff2e93', line: '#8a1f55', mono: true },
  { id: 'fuchsia', name: 'Fuchsia Queen', cat: 'boss', bg: '#2b0a2a', fg: '#ffd0f7', accent: '#ff4fd8', line: '#8f2a86', mono: true },
  { id: 'rosegold', name: 'Rose Gold', cat: 'boss', bg: '#2a1a1f', fg: '#f7cfc4', accent: '#e8a598' },
  { id: 'ornoir', name: 'Or noir', cat: 'boss', bg: '#0f0b05', fg: '#f0d28a', accent: '#d4af37', line: '#6b5518', mono: true },
  { id: 'diva', name: 'Diva violette', cat: 'boss', bg: '#1d0f2e', fg: '#ecd9ff', accent: '#c77dff' },
  { id: 'rouge', name: 'Rouge à lèvres', cat: 'boss', bg: '#1a0508', fg: '#ffccd5', accent: '#e01e37', line: '#7a1020', mono: true },
  { id: 'bubblegum', name: 'Bubblegum', cat: 'boss', bg: '#ffe3f1', fg: '#8a1556', accent: '#ff5fa8', line: '#ff9cc9', mono: true },
  { id: 'champagne', name: 'Champagne', cat: 'boss', bg: '#fbf1df', fg: '#5c4420', accent: '#c9a24d' },
  { id: 'lavande', name: 'Lavande', cat: 'boss', bg: '#f1eaff', fg: '#4a3470', accent: '#9d7bea' },

  // --- Néon & fun ---
  { id: 'cyberpunk', name: 'Cyberpunk', cat: 'neon', bg: '#0b0b1f', fg: '#a8f6ff', accent: '#ff2a6d' },
  { id: 'synthwave', name: 'Synthwave', cat: 'neon', bg: '#241b2f', fg: '#f6d6ff', accent: '#ff7edb' },
  { id: 'matrix', name: 'Matrix', cat: 'neon', bg: '#000a02', fg: '#39ff7a', accent: '#00ff41', line: '#0f6b2c', mono: true },
  { id: 'ambre', name: 'Terminal ambre', cat: 'neon', bg: '#120b00', fg: '#ffb000', accent: '#ff8c00', line: '#7a5200', mono: true },
  { id: 'sunset', name: 'Coucher de soleil', cat: 'neon', bg: '#2b1220', fg: '#ffd9b8', accent: '#ff7b54' },
  { id: 'aurore', name: 'Aurore boréale', cat: 'neon', bg: '#0a1a1f', fg: '#c9fff0', accent: '#5effc3' },
  { id: 'glacier', name: 'Glacier', cat: 'neon', bg: '#0e1a2b', fg: '#dff3ff', accent: '#7dd3fc' }
];

const NOCTIS_DEFAULTS = {
  enabled: true,
  theme: 'minuit',
  brightness: 100,
  contrast: 100,
  warmth: 0,
  disabledSites: []
};
