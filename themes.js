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
  { id: 'github', name: 'GitHub sombre', cat: 'sombre', bg: '#0d1117', fg: '#e6edf3', accent: '#58a6ff' },
  { id: 'night-owl', name: 'Night Owl', cat: 'sombre', bg: '#011627', fg: '#d6deeb', accent: '#82aaff' },
  { id: 'ayu', name: 'Ayu', cat: 'sombre', bg: '#0f1419', fg: '#e6e1cf', accent: '#ffb454' },
  { id: 'everforest', name: 'Everforest', cat: 'sombre', bg: '#2d353b', fg: '#d3c6aa', accent: '#a7c080' },
  { id: 'rose-pine', name: 'Rosé Pine', cat: 'sombre', bg: '#191724', fg: '#e0def4', accent: '#ebbcba' },
  { id: 'kanagawa', name: 'Kanagawa', cat: 'sombre', bg: '#1f1f28', fg: '#dcd7ba', accent: '#7e9cd8' },
  { id: 'cobalt', name: 'Cobalt', cat: 'sombre', bg: '#193549', fg: '#ffffff', accent: '#ffc600' },
  { id: 'palenight', name: 'Palenight', cat: 'sombre', bg: '#292d3e', fg: '#a6accd', accent: '#c792ea' },
  { id: 'carbone', name: 'Carbone', cat: 'sombre', bg: '#161616', fg: '#f4f4f4', accent: '#78a9ff' },
  { id: 'espresso', name: 'Espresso', cat: 'sombre', bg: '#2a211c', fg: '#e8dccb', accent: '#c8a27a' },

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
  { id: 'lin', name: 'Lin', cat: 'doux', bg: '#f3efe6', fg: '#44403a', accent: '#8c7b62' },
  { id: 'the-vert', name: 'Thé vert', cat: 'doux', bg: '#eef3e2', fg: '#3a4a2f', accent: '#7a9a4a' },
  { id: 'ciel', name: 'Ciel', cat: 'doux', bg: '#eaf2fb', fg: '#22364d', accent: '#4a86c5' },
  { id: 'peche', name: 'Pêche', cat: 'doux', bg: '#fff0e6', fg: '#5a3a2e', accent: '#f08a5d' },
  { id: 'liseuse', name: 'Liseuse', cat: 'doux', bg: '#e8e6df', fg: '#2a2a28', accent: '#555555' },
  { id: 'nuit-bleue', name: 'Nuit bleue', cat: 'doux', bg: '#101829', fg: '#c5d1e8', accent: '#6f9ceb' },
  { id: 'cacao', name: 'Cacao', cat: 'doux', bg: '#241a16', fg: '#e2d2c3', accent: '#c98f5f' },
  { id: 'olive', name: 'Olive', cat: 'doux', bg: '#1f2117', fg: '#d7d9c2', accent: '#a9b665' },

  // --- Clairs & graphiques ---
  { id: 'ligne-rouge', name: 'Ligne rouge', cat: 'clair', bg: '#ffffff', fg: '#1a1a1a', accent: '#e10600', line: '#e10600', mono: true },
  { id: 'ligne-bleue', name: 'Ligne bleue', cat: 'clair', bg: '#ffffff', fg: '#14213d', accent: '#1d4ed8', line: '#1d4ed8', mono: true },
  { id: 'cerise', name: 'Cerise', cat: 'clair', bg: '#fff7f7', fg: '#2b1215', accent: '#c1121f', line: '#f08080', mono: true },
  { id: 'encre', name: 'Encre', cat: 'clair', bg: '#ffffff', fg: '#000000', accent: '#000000', line: '#000000' },
  { id: 'ligne-verte', name: 'Ligne verte', cat: 'clair', bg: '#ffffff', fg: '#12261a', accent: '#0a8f3c', line: '#0a8f3c', mono: true },
  { id: 'ligne-violette', name: 'Ligne violette', cat: 'clair', bg: '#ffffff', fg: '#1f1633', accent: '#7c3aed', line: '#7c3aed', mono: true },
  { id: 'ligne-orange', name: 'Ligne orange', cat: 'clair', bg: '#ffffff', fg: '#2a1a0a', accent: '#f97316', line: '#f97316', mono: true },
  { id: 'ligne-rose', name: 'Ligne rose', cat: 'clair', bg: '#ffffff', fg: '#2b1220', accent: '#ec4899', line: '#ec4899', mono: true },
  { id: 'journal', name: 'Journal', cat: 'clair', bg: '#fbfaf7', fg: '#111111', accent: '#b91c1c', line: '#111111' },
  { id: 'plan', name: "Plan d'architecte", cat: 'clair', bg: '#f4f8ff', fg: '#0b2a5b', accent: '#2563eb', line: '#93b4f0', mono: true },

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
  { id: 'noir-rose', name: 'Noir & rose', cat: 'boss', bg: '#000000', fg: '#f5f5f5', accent: '#ff3d9a', line: '#ff3d9a', mono: true },
  { id: 'velours', name: 'Velours rouge', cat: 'boss', bg: '#2a0a12', fg: '#ffd9df', accent: '#ff4d6d', line: '#8a1f33', mono: true },
  { id: 'emeraude', name: 'Émeraude chic', cat: 'boss', bg: '#06231c', fg: '#d7f5e9', accent: '#2dd4a7', line: '#0f6b55', mono: true },
  { id: 'saphir', name: 'Saphir', cat: 'boss', bg: '#0a1230', fg: '#dbe4ff', accent: '#5b8cff', line: '#27408f', mono: true },
  { id: 'cuivre', name: 'Cuivre', cat: 'boss', bg: '#1c120d', fg: '#f3d5c0', accent: '#e07a3f', line: '#7a4222', mono: true },
  { id: 'perle', name: 'Perle', cat: 'boss', bg: '#f7f3ef', fg: '#3d3540', accent: '#b08fa0' },
  { id: 'licorne', name: 'Licorne', cat: 'boss', bg: '#f6edff', fg: '#5b2a86', accent: '#ff7ad9', line: '#c9a7ff' },

  // --- Néon & fun ---
  { id: 'cyberpunk', name: 'Cyberpunk', cat: 'neon', bg: '#0b0b1f', fg: '#a8f6ff', accent: '#ff2a6d' },
  { id: 'synthwave', name: 'Synthwave', cat: 'neon', bg: '#241b2f', fg: '#f6d6ff', accent: '#ff7edb' },
  { id: 'matrix', name: 'Matrix', cat: 'neon', bg: '#000a02', fg: '#39ff7a', accent: '#00ff41', line: '#0f6b2c', mono: true },
  { id: 'ambre', name: 'Terminal ambre', cat: 'neon', bg: '#120b00', fg: '#ffb000', accent: '#ff8c00', line: '#7a5200', mono: true },
  { id: 'sunset', name: 'Coucher de soleil', cat: 'neon', bg: '#2b1220', fg: '#ffd9b8', accent: '#ff7b54' },
  { id: 'aurore', name: 'Aurore boréale', cat: 'neon', bg: '#0a1a1f', fg: '#c9fff0', accent: '#5effc3' },
  { id: 'glacier', name: 'Glacier', cat: 'neon', bg: '#0e1a2b', fg: '#dff3ff', accent: '#7dd3fc' },
  { id: 'vaporwave', name: 'Vaporwave', cat: 'neon', bg: '#1a1033', fg: '#ffd1f7', accent: '#01cdfe' },
  { id: 'arcade', name: 'Arcade', cat: 'neon', bg: '#0d0221', fg: '#f8f0ff', accent: '#ffd319' },
  { id: 'laser', name: 'Laser rouge', cat: 'neon', bg: '#0a0000', fg: '#ffb3b3', accent: '#ff1a1a', line: '#7a0000', mono: true },
  { id: 'toxique', name: 'Toxique', cat: 'neon', bg: '#0b1200', fg: '#d8ff8a', accent: '#aaff00', line: '#4a7000', mono: true },
  { id: 'ultraviolet', name: 'Ultraviolet', cat: 'neon', bg: '#12002b', fg: '#e3ccff', accent: '#b026ff', line: '#5a1390', mono: true },
  { id: 'lagon', name: 'Lagon néon', cat: 'neon', bg: '#001a1f', fg: '#b8fff9', accent: '#00e5d4', line: '#00766e', mono: true }
];

const NOCTIS_DEFAULTS = {
  enabled: true,
  theme: 'minuit',
  brightness: 100,
  contrast: 100,
  warmth: 0,
  disabledSites: []
};
