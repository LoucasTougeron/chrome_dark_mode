// Noctis — applique le thème à la page, sans aucun filtre.
//
// Principe : pour chaque règle CSS du site qui pose une couleur (texte, fond, bordure…),
// on ajoute une règle jumelle, avec le même sélecteur, dont la couleur est recalculée
// pour le thème. Les images ne sont jamais touchées, et les états (:hover, :focus…)
// continuent de fonctionner puisque leurs règles ont elles aussi leur jumelle.
(() => {
  'use strict';

  if (window.__noctisLoaded) return;
  window.__noctisLoaded = true;

  const doc = document;
  const root = doc.documentElement;
  if (!root || root.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
  if (typeof CSSStyleSheet !== 'function' || !('adoptedStyleSheets' in doc)) return;

  let host = location.hostname;
  try {
    const ancestors = location.ancestorOrigins;
    if (ancestors && ancestors.length) host = new URL(ancestors[ancestors.length - 1]).hostname;
  } catch { /* on garde l'hôte du cadre */ }

  // ---------- couleurs du thème ----------

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const n = (v) => +v.toFixed(4);

  function toLab(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    };
  }

  let settings = { ...NOCTIS_DEFAULTS };
  let P = null; // paramètres du thème courant
  let version = 0; // augmente à chaque changement de thème ou de réglage

  function computeParams() {
    const theme = NOCTIS_THEMES.find((t) => t.id === settings.theme) || NOCTIS_THEMES[0];
    const B = toLab(theme.bg);
    const F = toLab(theme.fg);
    const A = toLab(theme.accent);
    const N = theme.line
      ? toLab(theme.line)
      : { L: B.L + (F.L - B.L) * 0.22, a: B.a + (F.a - B.a) * 0.22, b: B.b + (F.b - B.b) * 0.22 };

    const shift = ((settings.brightness - 100) / 100) * 0.3;
    const contrast = settings.contrast / 100;
    const warm = settings.warmth / 100;

    const Lb = clamp(B.L + shift);
    const Lf = clamp(Lb + (F.L - B.L) * contrast);
    const Ln = clamp(Lb + (N.L - B.L) * contrast);
    const lab = (L, o, k) => `oklab(${n(L)} ${n(o.a + 0.012 * warm * k)} ${n(o.b + 0.05 * warm * k)})`;

    P = {
      dark: B.L < F.L,
      Lb: n(Lb), Lf: n(Lf), Ln: n(Ln),
      // Limite que le texte ne franchit jamais, à bonne distance des fonds.
      tEdge: n(B.L < F.L ? Math.min(Lf, Lb + 0.45) : Math.max(Lf, Lb - 0.45)),
      ba: n(B.a + 0.012 * warm), bb: n(B.b + 0.05 * warm),
      fa: n(F.a + 0.01 * warm), fb: n(F.b + 0.04 * warm),
      la: n(N.a + 0.012 * warm), lb: n(N.b + 0.05 * warm),
      mono: !!theme.mono && Math.hypot(A.a, A.b) > 0.03,
      hue: n((Math.atan2(A.b, A.a) * 180) / Math.PI),
      bg: lab(Lb, B, 1), fg: lab(Lf, F, 0.8), line: lab(Ln, N, 1),
      accent: theme.accent
    };
    version++;
  }

  // Recalcule une couleur du site selon son rôle : b = fond, t = texte, l = ligne.
  // Tout est exprimé en CSS (couleurs relatives) : cela marche aussi quand la couleur
  // d'origine est une variable du site.
  function wrap(role, color) {
    const src = P.mono ? `oklch(from ${color} l c ${P.hue})` : color;
    if (role === 'b') {
      // Fonds opaques : les clairs et les sombres rejoignent le fond du thème, les
      // couleurs vives gardent leur teinte mais restent du côté du fond, pour que le
      // texte (qui part du côté opposé) soit toujours lisible dessus.
      // Fonds très transparents (voiles de survol, pastilles) : ils prennent la couleur
      // du texte, sinon ils disparaîtraient sur le nouveau fond.
      const tent = P.dark ? 'min(l*.4,(1 - l)*.8)' : 'min((1 - l)*.25,l*.5)';
      const sign = P.dark ? '+' : '-';
      const veil = 'clamp(0,(.35 - alpha)*4,1)';
      const L = `calc(${P.Lb} ${sign} ${tent} + ${veil}*(${n(P.Lf - P.Lb)} ${P.dark ? '-' : '+'} ${tent}))`;
      return `oklab(from ${src} ${L} calc(a*.85 + ${P.ba}) calc(b*.85 + ${P.bb}))`;
    }
    if (role === 't') {
      const L = P.dark
        ? `calc(min(max(l,${P.Lf} - l*.4,${P.tEdge}),${n(clamp(P.Lf + 0.05))}))`
        : `calc(max(min(l,${P.Lf} + (1 - l)*.25,${P.tEdge}),${n(clamp(P.Lf - 0.05))}))`;
      return `oklab(from ${src} ${L} calc(a*.9 + ${P.fa}) calc(b*.9 + ${P.fb}))`;
    }
    const L = P.dark
      ? `calc(${P.Ln} + min(l*.3,(1 - l)*.5))`
      : `calc(${P.Ln} - min((1 - l)*.3,l*.5))`;
    return `oklab(from ${src} ${L} calc(a*.8 + ${P.la}) calc(b*.8 + ${P.lb}))`;
  }

  // Les jumelles sont stockées sous forme de modèles : les couleurs à recalculer sont
  // balisées, ce qui permet de changer de thème sans relire les feuilles du site.
  const mark = (role, value) => `\u0001${role}\u0002${value}\u0003`;
  const MARK_RE = /\u0001([btl])\u0002([^\u0003]*)\u0003/g;
  const render = (template) => template.replace(MARK_RE, (_, role, value) => wrap(role, value));

  // ---------- lecture des valeurs CSS ----------

  const KEYWORDS = new Set([
    'inherit', 'initial', 'unset', 'revert', 'revert-layer', 'currentcolor',
    'transparent', 'none', 'auto', 'context-fill', 'context-stroke'
  ]);
  const SIMPLE = new Map([
    ['color', 't'], ['background-color', 'b'],
    ['border-top-color', 'l'], ['border-right-color', 'l'],
    ['border-bottom-color', 'l'], ['border-left-color', 'l'],
    ['border-inline-start-color', 'l'], ['border-inline-end-color', 'l'],
    ['border-block-start-color', 'l'], ['border-block-end-color', 'l'],
    ['column-rule-color', 'l'], ['outline-color', 't'], ['text-decoration-color', 't'],
    ['fill', 't'], ['stroke', 't'],
    ['-webkit-text-fill-color', 't'], ['-webkit-text-stroke-color', 't']
  ]);
  const BORDER_SHORTHANDS = [
    'border', 'border-color', 'border-block', 'border-inline',
    'border-block-color', 'border-inline-color',
    'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-block-start', 'border-block-end', 'border-inline-start', 'border-inline-end'
  ];
  const GRADIENT = /^(-webkit-)?(repeating-)?(linear|radial|conic)-gradient\(/i;
  const COLOR_FN = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;

  const colorCache = new Map();
  function isColor(value) {
    let known = colorCache.get(value);
    if (known === undefined) {
      if (colorCache.size > 5000) colorCache.clear();
      known = CSS.supports('color', value);
      colorCache.set(value, known);
    }
    return known;
  }

  let rootStyle = null;
  // Une variable CSS contient-elle une couleur ? true / false, ou null si on ne sait pas.
  function varIsColor(token) {
    const m = /^var\(\s*(--[^,\s)]+)/.exec(token);
    if (!m) return null;
    rootStyle = rootStyle || getComputedStyle(root);
    const value = rootStyle.getPropertyValue(m[1]).trim();
    return value ? isColor(value) : null;
  }

  // Découpe au premier niveau de parenthèses, sur les virgules ou sur les espaces.
  function splitTop(str, onComma) {
    const out = [];
    let depth = 0;
    let cur = '';
    let quote = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        cur += ch;
        if (ch === '\\') cur += str[++i] || '';
        else if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (depth === 0 && (onComma ? ch === ',' : ch === ' ' || ch === '\n' || ch === '\t')) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function colorValue(role, value, strict) {
    const low = value.toLowerCase();
    if (KEYWORDS.has(low)) return value;
    if (low.includes('var(')) {
      if (strict && varIsColor(value) === false) return value;
      return mark(role, value);
    }
    return isColor(value) ? mark(role, value) : value;
  }

  function absoluteUrl(token, base) {
    const m = /^url\(\s*(["']?)(.*?)\1\s*\)$/i.exec(token);
    if (!m || /^(data:|blob:|https?:|#)/i.test(m[2])) return token;
    try {
      return `url("${new URL(m[2], base).href}")`;
    } catch {
      return token;
    }
  }

  function gradientColor(token) {
    const low = token.toLowerCase();
    if (low === 'transparent' || low === 'currentcolor') return false;
    if (low.includes('var(')) {
      if (COLOR_FN.test(low)) return true;
      return low.startsWith('var(') && varIsColor(token) === true;
    }
    return isColor(token);
  }

  function imageToken(token, base) {
    if (GRADIENT.test(token) && token.endsWith(')')) {
      const open = token.indexOf('(');
      const args = splitTop(token.slice(open + 1, -1), true);
      return token.slice(0, open + 1) + args.map((arg) =>
        splitTop(arg, false).map((t) => (gradientColor(t) ? mark('b', t) : t)).join(' ')
      ).join(', ') + ')';
    }
    return /^url\(/i.test(token) ? absoluteUrl(token, base) : token;
  }

  const imageValue = (value, base) => splitTop(value, true).map((layer) =>
    splitTop(layer, false).map((t) => imageToken(t, base)).join(' ')
  ).join(', ');

  // "background: …" écrit avec des variables : les propriétés détaillées sont illisibles,
  // on retrouve donc la couleur (et les dégradés) dans le texte du raccourci.
  function backgroundShorthand(value, base) {
    const layers = splitTop(value, true);
    const last = splitTop(layers[layers.length - 1] || '', false);
    let color = null;
    for (const token of last) {
      const low = token.toLowerCase();
      if (GRADIENT.test(token) || /^(url|image-set|image)\(/i.test(token)) continue;
      if (low.includes('var(')) {
        if (COLOR_FN.test(low) || (low.startsWith('var(') && varIsColor(token) !== false)) color = token;
      } else if (!KEYWORDS.has(low) && isColor(token)) {
        color = token;
        break;
      }
    }
    let image = null;
    if (/gradient\(/i.test(value)) {
      const images = [];
      for (const layer of layers) {
        const tokens = splitTop(layer, false);
        const found = tokens.find((t) => GRADIENT.test(t) || /^(url|image-set|image)\(/i.test(t));
        if (!found && tokens.some((t) => /^var\(/i.test(t) && varIsColor(t) !== true)) {
          images.length = 0;
          break;
        }
        images.push(found ? imageToken(found, base) : 'none');
      }
      if (images.length) image = images.join(', ');
    }
    return { color: color && mark('b', color), image };
  }

  function borderShorthand(name, value, role) {
    const tokens = splitTop(value, false);
    if (name.endsWith('-color')) return tokens.map((t) => colorValue(role, t, false)).join(' ');
    let color = null;
    for (const token of tokens) {
      const low = token.toLowerCase();
      if (low.includes('var(')) {
        if (COLOR_FN.test(low) || (low.startsWith('var(') && varIsColor(token) !== false)) color = token;
      } else if (!KEYWORDS.has(low) && isColor(token)) {
        color = token;
        break;
      }
    }
    return color && mark(role, color);
  }

  // Jumelles des déclarations de couleur d'un bloc (règle CSS ou attribut style).
  function twinDeclarations(style, base, force, ctx) {
    let simple = '';
    let shorthand = '';
    let needBackground = false;
    let needBorder = false;
    let needOutline = false;
    const priority = (name) => (force || style.getPropertyPriority(name) ? '!important;' : ';');

    for (let i = 0; i < style.length; i++) {
      const name = style[i];
      const role = SIMPLE.get(name);
      if (role) {
        const value = style.getPropertyValue(name);
        if (!value) {
          if (name === 'background-color') needBackground = true;
          else if (name === 'outline-color') needOutline = true;
          else if (name.startsWith('border-')) needBorder = true;
          continue;
        }
        const strict = name === 'fill' || name === 'stroke';
        simple += `${name}:${colorValue(role, value, strict)}${priority(name)}`;
      } else if (name === 'background-image') {
        const value = style.getPropertyValue(name);
        if (value && value.includes('gradient(')) {
          simple += `${name}:${imageValue(value, base)}${priority(name)}`;
        }
      }
    }

    if (needBackground) {
      const value = style.getPropertyValue('background');
      if (value) {
        const twin = backgroundShorthand(value, base);
        if (twin.color) shorthand += `background-color:${twin.color}${priority('background')}`;
        if (twin.image) shorthand += `background-image:${twin.image}${priority('background')}`;
      } else if (ctx) {
        ctx.lostBackground = true;
      }
    }
    if (needBorder) {
      for (const name of BORDER_SHORTHANDS) {
        const value = style.getPropertyValue(name);
        if (!value || !value.includes('var(')) continue;
        const twin = borderShorthand(name, value, 'l');
        if (twin) shorthand += `${name.endsWith('-color') ? name : name + '-color'}:${twin}${priority(name)}`;
      }
    }
    if (needOutline) {
      const value = style.getPropertyValue('outline');
      const twin = value && borderShorthand('outline', value, 't');
      if (twin) shorthand += `outline-color:${twin}${priority('outline')}`;
    }
    return shorthand + simple;
  }

  // ---------- feuilles de style ----------

  const fetched = new Map(); // url → CSSStyleSheet | 'pending' | 'failed'
  let fetchEpoch = 0;
  let domEpoch = 0; // augmente quand la page a fini de se construire

  function requestFetch(url) {
    fetched.set(url, 'pending');
    try {
      chrome.runtime.sendMessage({ type: 'noctis-fetch', url }, (res) => {
        if (chrome.runtime.lastError || !res || !res.ok) {
          fetched.set(url, 'failed');
        } else {
          const sheet = new CSSStyleSheet({ baseURL: url });
          try { sheet.replaceSync(res.css); } catch { /* feuille illisible */ }
          fetched.set(url, sheet);
        }
        fetchEpoch++;
        scheduleSync(0);
      });
    } catch {
      fetched.set(url, 'failed');
    }
  }

  // Règles d'une feuille. Celles d'un autre domaine sont illisibles depuis la page :
  // on les fait télécharger par le service worker.
  function rulesOf(sheet, ctx) {
    try {
      return sheet.cssRules;
    } catch {
      const url = sheet.href;
      if (!url || !/^https?:/i.test(url)) return null;
      const state = fetched.get(url);
      if (state instanceof CSSStyleSheet) return state.cssRules;
      if (state === undefined) requestFetch(url);
      if (fetched.get(url) === 'pending') ctx.pending = true;
      return null;
    }
  }

  // Cas limite : "background: …var(…)" suivi d'un "background-repeat" (ou autre) dans la
  // même règle. Le navigateur ne redonne alors plus le texte d'origine ; on lit donc le
  // résultat calculé sur un élément de la page qui correspond au sélecteur.
  const STATE_RE = /:(hover|focus|active|visited|checked|disabled|target)|&/;
  const PSEUDO_RE = /(::?(?:before|after|marker|backdrop|placeholder|first-line|first-letter))s*$/i;

  function computedBackground(selectorText, ctx) {
    if (STATE_RE.test(selectorText)) return '';
    ctx.lost = true;
    const selector = splitTop(selectorText, true)[0] || '';
    const pseudo = PSEUDO_RE.exec(selector);
    let el = null;
    try {
      el = doc.querySelector((pseudo ? selector.slice(0, pseudo.index) : selector) || '*');
    } catch { /* sélecteur non interrogeable */ }
    if (!el) return '';
    const computed = getComputedStyle(el, pseudo ? pseudo[1] : null);
    let out = '';
    const color = computed.backgroundColor;
    if (color && !/^rgba(0, 0, 0, 0)$|^transparent$/.test(color)) out += `background-color:${mark('b', color)};`;
    const image = computed.backgroundImage;
    if (image && image.includes('gradient(')) out += `background-image:${imageValue(image, ctx.base)};`;
    return out;
  }

  // Les contrôles des lecteurs vidéo sont dessinés par-dessus l'image : on n'y touche pas.
  const PLAYER_RE = /\.(ytp-|html5-video-player|html5-main-video|vjs-|video-js|jw-|jwplayer|plyr|shaka-|dplayer|mejs)/;

  const PLAYER_SELECTOR = '.html5-video-player,.video-js,.jwplayer,.plyr,.shaka-video-container';

  const NestedDeclarations = typeof CSSNestedDeclarations === 'function' ? CSSNestedDeclarations : null;
  const group = (prelude, inner) => (inner ? `${prelude}{${inner}}` : '');

  function buildRules(rules, ctx) {
    let out = '';
    for (let i = 0; i < rules.length; i++) out += buildRule(rules[i], ctx);
    return out;
  }

  function buildRule(rule, ctx) {
    if (rule instanceof CSSStyleRule) {
      if (PLAYER_RE.test(rule.selectorText)) return '';
      ctx.lostBackground = false;
      let declarations = twinDeclarations(rule.style, ctx.base, false, ctx);
      if (ctx.lostBackground) declarations = computedBackground(rule.selectorText, ctx) + declarations;
      const nested = rule.cssRules && rule.cssRules.length ? buildRules(rule.cssRules, ctx) : '';
      return declarations || nested ? `${rule.selectorText}{${declarations}${nested}}` : '';
    }
    if (NestedDeclarations && rule instanceof NestedDeclarations) {
      return twinDeclarations(rule.style, ctx.base, false);
    }
    if (rule instanceof CSSImportRule) {
      if (!rule.styleSheet) return '';
      const rules = rulesOf(rule.styleSheet, ctx);
      if (!rules) return '';
      const base = ctx.base;
      ctx.base = rule.styleSheet.href || base;
      let inner = buildRules(rules, ctx);
      ctx.base = base;
      const media = rule.media && rule.media.mediaText;
      if (media && media !== 'all') inner = group(`@media ${media}`, inner);
      if (rule.supportsText) inner = group(`@supports (${rule.supportsText})`, inner);
      if (typeof rule.layerName === 'string') inner = group(`@layer ${rule.layerName}`, inner);
      return inner;
    }
    if (!rule.cssRules || !rule.cssRules.length) return '';
    if (rule instanceof CSSMediaRule) return group(`@media ${rule.media.mediaText}`, buildRules(rule.cssRules, ctx));
    if (rule instanceof CSSSupportsRule) return group(`@supports ${rule.conditionText}`, buildRules(rule.cssRules, ctx));
    if (typeof CSSLayerBlockRule === 'function' && rule instanceof CSSLayerBlockRule) {
      return group(`@layer ${rule.name}`, buildRules(rule.cssRules, ctx));
    }
    if (typeof CSSContainerRule === 'function' && rule instanceof CSSContainerRule) {
      return group(`@container ${rule.conditionText}`, buildRules(rule.cssRules, ctx));
    }
    if (typeof CSSScopeRule === 'function' && rule instanceof CSSScopeRule) {
      const prelude = '@scope' + (rule.start ? ` (${rule.start})` : '') + (rule.end ? ` to (${rule.end})` : '');
      return group(prelude, buildRules(rule.cssRules, ctx));
    }
    if (typeof CSSStartingStyleRule === 'function' && rule instanceof CSSStartingStyleRule) {
      return group('@starting-style', buildRules(rule.cssRules, ctx));
    }
    return '';
  }

  // Empreinte peu coûteuse d'une feuille, pour repérer les règles ajoutées par script.
  function signature(sheet) {
    const media = sheet.media ? sheet.media.mediaText : '';
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      const state = fetched.get(sheet.href);
      return `x|${sheet.href}|${state instanceof CSSStyleSheet ? 'ok' : state}|${media}`;
    }
    const count = rules.length;
    const last = count ? rules[count - 1] : null;
    const tail = !last ? 0 : last.cssRules ? last.cssRules.length : last.cssText.length;
    return `${count}|${tail}|${media}`;
  }

  const mine = new WeakSet(); // feuilles créées par Noctis
  const twins = new WeakMap(); // feuille du site → { twin, sig, template, pending, version }

  function newSheet() {
    const sheet = new CSSStyleSheet();
    mine.add(sheet);
    return sheet;
  }

  function twinFor(sheet) {
    let entry = twins.get(sheet);
    if (!entry) {
      entry = { twin: newSheet(), sig: null, template: '', pending: false, lost: false, version: -1 };
      twins.set(sheet, entry);
    }
    const base = signature(sheet);
    const extra = (e) => (e.pending ? '|f' + fetchEpoch : '') + (e.lost ? '|d' + domEpoch : '');
    if (base + extra(entry) !== entry.sig) {
      const ctx = { base: sheet.href || doc.baseURI, pending: false, lost: false, lostBackground: false };
      let template = '';
      // Les valeurs calculées lues en repli ne doivent pas inclure notre propre jumelle.
      if (entry.lost) entry.twin.disabled = true;
      try {
        const rules = rulesOf(sheet, ctx);
        if (rules) template = buildRules(rules, ctx);
      } catch { /* feuille illisible : on la laisse telle quelle */ }
      const media = sheet.media ? sheet.media.mediaText : '';
      if (template && media && media !== 'all') template = `@media ${media}{${template}}`;
      entry.template = template;
      entry.pending = ctx.pending;
      entry.lost = ctx.lost;
      entry.sig = base + extra(entry);
      entry.version = -1;
    }
    if (entry.version !== version) {
      try { entry.twin.replaceSync(render(entry.template)); } catch { /* ignoré */ }
      entry.version = version;
    }
    if (entry.twin.disabled !== sheet.disabled) entry.twin.disabled = sheet.disabled;
    return entry.template ? entry.twin : null;
  }

  // ---------- feuilles propres à Noctis ----------

  let baseSheet = null;
  let cloakSheet = null;
  let inlineSheet = null;

  function renderBase() {
    const { bg, fg, line, accent } = P;
    const surface = `color-mix(in oklab, ${bg} 90%, ${fg})`;
    const raised = `color-mix(in oklab, ${bg} 84%, ${fg})`;
    const notColor = ':not([V="none" i],[V^="url" i],[V="currentcolor" i],[V="transparent" i],[V="inherit" i])' +
      `:not(:is(${PLAYER_SELECTOR}) *)`;
    const attr = (name, role) => wrap(role, `attr(${name} type(<color>))`);
    baseSheet.replaceSync(
      `:root{color-scheme:${P.dark ? 'dark' : 'light'}!important;accent-color:${accent};` +
      `scrollbar-color:color-mix(in oklab, ${bg} 65%, ${fg}) ${bg}}` +
      `:where(html){background-color:${bg};color:${fg}}` +
      `:where(a:any-link){color:${accent}}` +
      `:where(a:visited){color:color-mix(in oklab, ${accent} 70%, ${fg})}` +
      ':where(input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file],' +
      '[type=image],[type=submit],[type=button],[type=reset]),textarea,select)' +
      `{background-color:${surface};color:${fg};border-color:${line}}` +
      ':where(button,input[type=submit],input[type=button],input[type=reset])' +
      `{background-color:${raised};color:${fg};border-color:${line}}` +
      `:where(hr){color:${line};border-color:${line}}` +
      `:where(mark){background-color:${wrap('b', 'yellow')};color:${wrap('t', 'black')}}` +
      `::placeholder{color:color-mix(in oklab, ${fg} 55%, ${bg})}` +
      `::selection{background-color:${accent};color:${bg}}` +
      // Couleurs posées en attributs HTML / SVG.
      `:where(svg [fill]${notColor.replaceAll('V', 'fill')}){fill:${attr('fill', 't')}}` +
      `:where(svg [stroke]${notColor.replaceAll('V', 'stroke')}){stroke:${attr('stroke', 't')}}` +
      `:where([bgcolor]){background-color:${attr('bgcolor', 'b')}}` +
      `:where(font[color]){color:${attr('color', 't')}}`
    );
  }

  // Pendant le chargement, tout est peint aux couleurs du thème pour éviter un éclair blanc.
  function renderCloak() {
    cloakSheet.replaceSync(
      'html,body,body :not(img,video,canvas,svg,svg *,iframe,picture,object,embed)' +
      `{background-color:${P.bg}!important;color:${P.fg}!important;border-color:${P.line}!important}`
    );
  }

  // ---------- attributs style ----------

  const INLINE_RE = /color|background|border|fill|stroke|outline/i;
  const inlineState = new WeakMap(); // élément → { id, text }
  let inlineTemplates = [];
  let dirty = new Set();

  function setInlineRule(id) {
    const text = `[data-noctis="${id}"]{${render(inlineTemplates[id])}}`;
    try {
      if (id < inlineSheet.cssRules.length) inlineSheet.deleteRule(id);
      inlineSheet.insertRule(text, id);
    } catch {
      try { inlineSheet.insertRule(`[data-noctis="${id}"]{}`, id); } catch { /* ignoré */ }
    }
  }

  function processInline(el) {
    const text = el.getAttribute('style') || '';
    let state = inlineState.get(el);
    if (state && state.text === text) return;
    let template = '';
    if (text && INLINE_RE.test(text)) {
      try { template = twinDeclarations(el.style, doc.baseURI, true); } catch { /* ignoré */ }
    }
    if (!state) {
      state = { id: -1, text, changes: 0 };
      inlineState.set(el, state);
    }
    state.text = text;
    if (state.id < 0) {
      if (!template) return;
      state.id = inlineTemplates.length;
      inlineTemplates.push(template);
      el.setAttribute('data-noctis', state.id);
    } else {
      if (inlineTemplates[state.id] === template) return;
      // Un style réécrit en boucle (animation par script) : on arrête de le suivre.
      if (++state.changes > 40) return;
      inlineTemplates[state.id] = template;
    }
    setInlineRule(state.id);
  }

  function flushInline() {
    if (!dirty.size) return;
    const batch = dirty;
    dirty = new Set();
    for (const el of batch) if (el.isConnected) processInline(el);
  }

  function renderInline() {
    inlineSheet.replaceSync(
      inlineTemplates.map((t, id) => `[data-noctis="${id}"]{${render(t)}}`).join('')
    );
  }

  // ---------- garde-fou : texte lisible sur les boutons ----------
  // Après application du thème, on mesure le contraste réel de chaque bouton ; s'il est
  // trop faible (fond en image, règle illisible, cas imprévu), on force la couleur du texte.

  const FIX = 'data-noctis-fix';
  const GUARD_SELECTOR =
    'button,[role="button"],[role="tab"],[role="menuitem"],summary,' +
    'input[type="submit"],input[type="button"],input[type="reset"],' +
    'a[class*="btn" i],a[class*="button" i],span[class*="btn" i],label[class*="btn" i]';
  const FIRST_COLOR = /(rgba?\([^)]+\)|oklab\([^)]+\)|oklch\([^)]+\)|color\([^)]+\)|#[0-9a-f]{3,8})/i;
  let guardSheet = null;
  let guardSeen = new WeakSet();
  let guardTimer = 0;
  let probe = null;
  const probeCache = new Map();

  // Lit n'importe quelle couleur CSS calculée : { y: luminance, a: opacité }.
  function measure(color) {
    let hit = probeCache.get(color);
    if (hit) return hit;
    if (!probe) {
      const canvas = doc.createElement('canvas');
      canvas.width = canvas.height = 1;
      probe = canvas.getContext('2d', { willReadFrequently: true });
    }
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#000';
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    hit = { y: 0.2126 * lin(d[0]) + 0.7152 * lin(d[1]) + 0.0722 * lin(d[2]), a: d[3] / 255 };
    if (probeCache.size > 3000) probeCache.clear();
    probeCache.set(color, hit);
    return hit;
  }

  // Fond réellement visible derrière un élément ; null si c'est une image.
  function backdropOf(el) {
    for (let node = el; node && node.nodeType === 1;) {
      const computed = getComputedStyle(node);
      const image = computed.backgroundImage;
      if (image && image !== 'none') {
        if (image.includes('url(')) return null;
        const first = FIRST_COLOR.exec(image);
        const color = first && measure(first[1]);
        if (color && color.a > 0.5) return color;
      }
      const color = measure(computed.backgroundColor);
      if (color.a > 0.5) return color;
      const parent = node.parentElement;
      node = parent || (node.getRootNode && node.getRootNode().host) || null;
    }
    return null;
  }

  function fixText(el) {
    if (el.hasAttribute(FIX)) el.removeAttribute(FIX);
    const text = measure(getComputedStyle(el).color);
    if (text.a < 0.3) return;
    const back = backdropOf(el);
    if (!back) return;
    const ratio = (Math.max(text.y, back.y) + 0.05) / (Math.min(text.y, back.y) + 0.05);
    if (ratio < 2.8) el.setAttribute(FIX, back.y > 0.22 ? 'd' : 'l');
  }

  function hasOwnText(el) {
    for (let node = el.firstChild; node; node = node.nextSibling) {
      if (node.nodeType === 3 && node.nodeValue.trim()) return true;
    }
    return false;
  }

  function guard(el) {
    if (!running || !el.isConnected) return;
    try {
      if (el.closest(PLAYER_SELECTOR)) return;
      fixText(el);
      let count = 0;
      for (const child of el.querySelectorAll('*')) {
        if (++count > 12) break;
        if (hasOwnText(child)) fixText(child);
      }
    } catch { /* ignoré */ }
  }

  function guardPass() {
    if (!running || cloakOn) return;
    let done = 0;
    let more = false;
    for (const el of doc.querySelectorAll(GUARD_SELECTOR)) {
      if (guardSeen.has(el)) continue;
      if (done >= 250) { more = true; break; }
      guardSeen.add(el);
      guard(el);
      done++;
    }
    if (more) scheduleGuard(300);
  }

  function scheduleGuard(delay) {
    clearTimeout(guardTimer);
    guardTimer = setTimeout(guardPass, delay);
  }

  // Au survol ou au focus, le bouton change de couleurs : on revérifie.
  function onInteract(event) {
    const target = event.target;
    const el = target && target.closest ? target.closest(GUARD_SELECTOR) : null;
    if (event.type === 'click') {
      setTimeout(() => { guardSeen = new WeakSet(); scheduleGuard(0); }, 200);
    }
    if (!el) return;
    setTimeout(() => guard(el), 60);
    setTimeout(() => guard(el), 400);
  }

  function renderGuard() {
    const light = P.dark ? P.fg : P.bg;
    const dark = P.dark ? P.bg : P.fg;
    guardSheet.replaceSync(
      `[${FIX}="l"]{color:${light}!important}[${FIX}="d"]{color:${dark}!important}`
    );
    guardSeen = new WeakSet();
  }

  // ---------- synchronisation ----------

  const INTERACTIONS = ['pointerover', 'pointerout', 'focusin', 'focusout', 'click'];
  let running = false;
  let observer = null;
  let timer = 0;
  let poll = 0;
  let cloakOn = false;
  const scopes = new Set(); // document + racines shadow ouvertes

  function syncScope(scope) {
    const pageAdopted = scope.adoptedStyleSheets.filter((s) => !mine.has(s));
    const want = pageAdopted.slice();
    want.push(baseSheet);
    if (scope === doc && cloakOn) want.push(cloakSheet);
    const seen = new Set();
    for (const sheet of [...scope.styleSheets, ...pageAdopted]) {
      const twin = twinFor(sheet);
      if (twin && !seen.has(twin)) {
        seen.add(twin);
        want.push(twin);
      }
    }
    if (scope === doc) want.push(inlineSheet);
    want.push(guardSheet);
    const current = scope.adoptedStyleSheets;
    if (current.length !== want.length || want.some((s, i) => s !== current[i])) {
      scope.adoptedStyleSheets = want;
    }
  }

  function findShadowRoots(node) {
    const get = chrome.dom && chrome.dom.openOrClosedShadowRoot
      ? (el) => chrome.dom.openOrClosedShadowRoot(el)
      : (el) => el.shadowRoot;
    for (const el of node.querySelectorAll('*')) {
      if (!el.localName.includes('-')) continue;
      let shadow = null;
      try { shadow = get(el); } catch { /* ignoré */ }
      if (shadow && !scopes.has(shadow)) {
        scopes.add(shadow);
        findShadowRoots(shadow);
      }
    }
  }

  function sync() {
    if (!running) return;
    flushInline();
    for (const scope of scopes) {
      if (scope !== doc && !scope.host.isConnected) {
        scopes.delete(scope);
        continue;
      }
      try { syncScope(scope); } catch { /* ignoré */ }
    }
    scheduleGuard(500);
  }

  function scheduleSync(delay) {
    if (!running) return;
    clearTimeout(timer);
    timer = setTimeout(sync, delay === undefined ? 40 : delay);
  }

  function onMutations(records) {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.attributeName === 'style') dirty.add(record.target);
      } else if (record.type === 'childList') {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.hasAttribute('style')) dirty.add(node);
          if (node.firstElementChild) {
            for (const el of node.querySelectorAll('[style]')) dirty.add(el);
          }
        }
      }
    }
    scheduleSync();
  }

  function dropCloak() {
    if (!cloakOn) return;
    cloakOn = false;
    sync();
  }

  function onLinkLoad(event) {
    if (event.target && event.target.localName === 'link') scheduleSync(0);
  }

  function onReady() {
    for (const el of doc.querySelectorAll('[style]')) dirty.add(el);
    domEpoch++;
    sync();
    setTimeout(dropCloak, 250);
  }

  function start() {
    running = true;
    computeParams();
    baseSheet = baseSheet || newSheet();
    cloakSheet = cloakSheet || newSheet();
    inlineSheet = inlineSheet || newSheet();
    guardSheet = guardSheet || newSheet();
    renderBase();
    renderCloak();
    renderInline();
    renderGuard();
    scopes.add(doc);

    cloakOn = doc.readyState === 'loading';
    if (cloakOn) {
      doc.addEventListener('DOMContentLoaded', onReady, { once: true });
      setTimeout(dropCloak, 4000);
    } else {
      for (const el of doc.querySelectorAll('[style]')) dirty.add(el);
    }

    observer = new MutationObserver(onMutations);
    observer.observe(doc, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['style', 'media', 'disabled', 'href', 'rel']
    });
    doc.addEventListener('load', onLinkLoad, true);
    for (const type of INTERACTIONS) doc.addEventListener(type, onInteract, true);
    if (doc.readyState !== 'complete') {
      window.addEventListener('load', () => { domEpoch++; scheduleSync(300); }, { once: true });
    }
    poll = setInterval(() => {
      if (doc.visibilityState === 'hidden') return;
      try { findShadowRoots(doc); } catch { /* ignoré */ }
      sync();
    }, 1200);
    sync();
  }

  function stop() {
    running = false;
    clearTimeout(timer);
    clearInterval(poll);
    if (observer) observer.disconnect();
    observer = null;
    doc.removeEventListener('load', onLinkLoad, true);
    for (const type of INTERACTIONS) doc.removeEventListener(type, onInteract, true);
    clearTimeout(guardTimer);
    for (const scope of scopes) {
      try {
        scope.adoptedStyleSheets = scope.adoptedStyleSheets.filter((s) => !mine.has(s));
      } catch { /* ignoré */ }
    }
    scopes.clear();
  }

  function refresh() {
    const wanted = settings.enabled && !(settings.disabledSites || []).includes(host);
    if (!wanted) {
      if (running) stop();
      return;
    }
    if (!running) return start();
    computeParams();
    renderBase();
    renderInline();
    renderGuard();
    sync();
  }

  chrome.storage.local.get(NOCTIS_DEFAULTS, (data) => {
    if (chrome.runtime.lastError) return;
    settings = { ...NOCTIS_DEFAULTS, ...data };
    refresh();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const key of Object.keys(changes)) {
      if (!(key in NOCTIS_DEFAULTS)) continue;
      const value = changes[key].newValue;
      settings[key] = value === undefined ? NOCTIS_DEFAULTS[key] : value;
    }
    refresh();
  });
})();
