/**
 * GESTOR DE TEMAS Y FONDOS INDEPENDIENTES (theme.js)
 * - 16 temas nativos elegibles independientemente.
 * - Motor de fondos animados en Canvas desacoplado del tema.
 * - Soporte de imagen de fondo de página personalizada.
 * - Transiciones fluidas con View Transitions API y onda circular.
 */

const ThemeManager = (() => {
  const THEME_KEY = 'my_notes_theme';
  const BG_EFFECT_KEY = 'my_notes_bg_effect';
  const BG_DIM_KEY = 'my_notes_bg_dim';
  const htmlEl = document.documentElement;

  const THEMES = [
    { id: 'light', name: 'Día Neón', bg: '#EEF1F5', accent: '#00E676', defaultEffect: 'dots', desc: 'Blanco atenuado y verde neón' },
    { id: 'sunset', name: 'Atardecer', bg: '#F8E2D0', accent: '#FF5A1F', defaultEffect: 'waves', desc: 'Tonos cálidos y coral' },
    { id: 'dark', name: 'Noche OLED', bg: '#000000', accent: '#A855F7', defaultEffect: 'particles', desc: 'Negro puro y morado neón' },
    { id: 'ocean', name: 'Océano Profundo', bg: '#061320', accent: '#06B6D4', defaultEffect: 'bubbles', desc: 'Azul abisal y cian eléctrico' },
    { id: 'forest', name: 'Bosque Místico', bg: '#07140E', accent: '#10B981', defaultEffect: 'fireflies', desc: 'Verde pino y luciérnagas' },
    { id: 'cyberpunk', name: 'Cyberpunk', bg: '#0D0B1A', accent: '#FACC15', defaultEffect: 'grid', desc: 'Índigo y amarillo neón' },
    { id: 'sakura', name: 'Sakura', bg: '#FDF2F6', accent: '#EC4899', defaultEffect: 'sakura', desc: 'Rosa suave y pétalos' },
    { id: 'nordic', name: 'Nórdico Polar', bg: '#2E3440', accent: '#88C0D0', defaultEffect: 'snow', desc: 'Gris ártico y azul glacial' },
    { id: 'coffee', name: 'Café Espresso', bg: '#1B130E', accent: '#F59E0B', defaultEffect: 'dots', desc: 'Marrón tostado y caramelo' },
    { id: 'crimson', name: 'Carmesí Nocturno', bg: '#0F0709', accent: '#F43F5E', defaultEffect: 'embers', desc: 'Carbón y rojo rubí' },
    { id: 'lavender', name: 'Lavanda Suave', bg: '#F3EFFB', accent: '#7C3AED', defaultEffect: 'dots', desc: 'Lila claro y violeta' },
    { id: 'matrix', name: 'Matrix Terminal', bg: '#020804', accent: '#00FF41', defaultEffect: 'rain', desc: 'Negro terminal y lluvia digital' },
    { id: 'gold', name: 'Oro Imperial', bg: '#0D0D0F', accent: '#EAB308', defaultEffect: 'stars', desc: 'Obsidiana y dorado brillante' },
    { id: 'mint', name: 'Menta Fresca', bg: '#E8F8F4', accent: '#0D9488', defaultEffect: 'waves', desc: 'Turquesa claro y menta' },
    { id: 'galaxy', name: 'Galaxia Cósmica', bg: '#08091A', accent: '#D946EF', defaultEffect: 'stars', desc: 'Azul espacial y estrellas' },
    { id: 'synthwave', name: 'Synthwave Retro', bg: '#190B28', accent: '#FF2A85', defaultEffect: 'grid', desc: 'Púrpura ochentero y neón' },
    { id: 'autumn', name: 'Otoño Dorado', bg: '#FBF1E3', accent: '#D2691E', defaultEffect: 'leaves', desc: 'Hojas de arce y luz de tarde' },
    { id: 'aurora', name: 'Aurora Boreal', bg: '#07131F', accent: '#34D399', defaultEffect: 'aurora', desc: 'Cielo polar con cortinas de luz' },
    { id: 'snow', name: 'Invierno Nevado', bg: '#EEF5FB', accent: '#3B82F6', defaultEffect: 'snow', desc: 'Montañas blancas y nevada suave' },
    { id: 'sakuranight', name: 'Hanami Nocturno', bg: '#1A0F1E', accent: '#F472B6', defaultEffect: 'sakura', desc: 'Pagoda bajo la luna y pétalos' }
  ];

  // =========================================================================
  // COLORES DEL SISTEMA: temas sólidos generados (12 colores x claro/oscuro)
  // =========================================================================
  const SOLIDS = [
    { key: 'rojo', name: 'Rojo', h: 352, s: 72 }, { key: 'naranja', name: 'Naranja', h: 20, s: 82 },
    { key: 'ambar', name: 'Ámbar', h: 40, s: 88 }, { key: 'verde', name: 'Verde', h: 140, s: 55 },
    { key: 'turquesa', name: 'Turquesa', h: 174, s: 62 }, { key: 'cian', name: 'Cian', h: 194, s: 70 },
    { key: 'azul', name: 'Azul', h: 214, s: 75 }, { key: 'indigo', name: 'Índigo', h: 236, s: 60 },
    { key: 'violeta', name: 'Violeta', h: 272, s: 58 }, { key: 'rosa', name: 'Rosa', h: 332, s: 68 },
    { key: 'marron', name: 'Marrón', h: 24, s: 32 }, { key: 'grafito', name: 'Grafito', h: 215, s: 10 }
  ];

  const solidPalette = (c, mode) => {
    const h = c.h;
    const s = c.s;
    const q = (sat, l, a) => (a === undefined ? `hsl(${h} ${Math.round(sat)}% ${l}%)` : `hsl(${h} ${Math.round(sat)}% ${l}% / ${a})`);
    const dark = mode === 'dark';
    const accent = dark ? q(s * 0.9, 68) : q(s, 40);
    const accentHover = dark ? q(s * 0.95, 76) : q(s, 32);
    return {
      'bg-app': dark ? q(s * 0.3, 8) : q(Math.min(60, s * 0.7), 96),
      'bg-sidebar': dark ? q(s * 0.28, 10) : q(Math.min(55, s * 0.6), 93),
      'bg-surface': dark ? q(s * 0.28, 11) : q(Math.min(55, s * 0.6), 98),
      'bg-card': dark ? q(s * 0.26, 14) : q(Math.min(55, s * 0.6), 99),
      'bg-card-hover': dark ? q(s * 0.26, 17) : q(Math.min(55, s * 0.6), 97),
      'bg-input': dark ? q(s * 0.26, 9) : q(Math.min(45, s * 0.5), 91),
      'bg-active-item': dark ? q(s * 0.45, 22) : q(Math.min(70, s * 0.8), 88),
      'bg-modal-backdrop': dark ? 'rgba(0,0,0,0.72)' : 'rgba(20,12,12,0.45)',
      'text-primary': dark ? q(20, 94) : q(35, 12),
      'text-secondary': dark ? q(12, 76) : q(22, 32),
      'text-muted': dark ? q(8, 56) : q(12, 48),
      'text-on-accent': dark ? q(40, 10) : '#FFFFFF',
      'border-color': dark ? q(s * 0.25, 21) : q(35, 86),
      'border-hover': dark ? q(s * 0.3, 32) : q(40, 74),
      'border-accent': accent,
      'border-active': accentHover,
      'accent-primary': accent,
      'accent-primary-hover': accentHover,
      'accent-secondary': `hsl(${(h + 28) % 360} ${Math.round(s * 0.7)}% ${dark ? 64 : 48}%)`,
      'accent-glow': dark ? `hsl(${h} ${Math.round(s)}% 68% / 0.26)` : `hsl(${h} ${Math.round(s)}% 40% / 0.22)`,
      'badge-bg': dark ? q(s * 0.5, 19) : q(70, 92),
      'badge-text': accentHover,
      'badge-border': dark ? q(s * 0.4, 33) : q(60, 78),
      'color-danger': dark ? '#F87171' : '#DC2626',
      'color-danger-bg': dark ? '#3A1618' : '#FEE2E2',
      'color-danger-border': dark ? '#7F2A30' : '#FCA5A5',
      'color-pinned': accent
    };
  };

  (() => {
    let css = '';
    SOLIDS.forEach((c) => {
      ['light', 'dark'].forEach((mode) => {
        const pal = solidPalette(c, mode);
        css += `[data-theme="s-${c.key}-${mode}"] {${Object.entries(pal).map(([k, v]) => `--${k}:${v};`).join('')}}\n`;
        THEMES.push({
          id: `s-${c.key}-${mode}`, name: `${c.name} ${mode === 'dark' ? 'oscuro' : 'claro'}`,
          bg: pal['bg-app'], accent: pal['accent-primary'], defaultEffect: 'none',
          desc: 'Color del sistema', group: 'solid', key: c.key, mode
        });
      });
    });
    const style = document.createElement('style');
    style.id = 'solidThemeStyles';
    style.textContent = css;
    document.head.appendChild(style);
  })();

  // =========================================================================
  // COLOR DE ACENTO PERSONALIZABLE (opcionalmente tiñe también los fondos)
  // =========================================================================
  const ACCENT_KEY = 'my_notes_accent';
  const ACCENTS = [
    { key: 'rosa', name: 'Rosa', color: '#EC4899' }, { key: 'rojo', name: 'Rojo', color: '#EF4444' },
    { key: 'naranja', name: 'Naranja', color: '#F97316' }, { key: 'ambar', name: 'Ámbar', color: '#F59E0B' },
    { key: 'amarillo', name: 'Amarillo', color: '#EAB308' }, { key: 'lima', name: 'Lima', color: '#84CC16' },
    { key: 'verde', name: 'Verde', color: '#22C55E' }, { key: 'turquesa', name: 'Turquesa', color: '#14B8A6' },
    { key: 'cian', name: 'Cian', color: '#06B6D4' }, { key: 'azul', name: 'Azul', color: '#3B82F6' },
    { key: 'indigo', name: 'Índigo', color: '#6366F1' }, { key: 'violeta', name: 'Violeta', color: '#8B5CF6' },
    { key: 'morado', name: 'Morado', color: '#A855F7' }, { key: 'gris', name: 'Gris', color: '#64748B' }
  ];
  let appliedAccentVars = [];

  const hexToHsl = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  };

  const getAccent = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(ACCENT_KEY) || '{}');
      return { color: /^#[0-9a-f]{6}$/i.test(saved.color || '') ? saved.color : null, key: saved.key || null, all: Boolean(saved.all) };
    } catch (err) {
      return { color: null, key: null, all: false };
    }
  };

  function applyAccent() {
    const cfg = getAccent();
    appliedAccentVars.forEach(v => htmlEl.style.removeProperty(`--${v}`));
    appliedAccentVars = [];
    htmlEl.removeAttribute('data-accent');
    htmlEl.removeAttribute('data-accent-all');
    const hsl = cfg.color ? hexToHsl(cfg.color) : null;
    if (!hsl) return;

    const light = isLightTheme(currentThemeId || htmlEl.getAttribute('data-theme') || 'light');
    const sat = Math.max(8, Math.min(92, hsl.s));
    const accL = light ? Math.min(hsl.l, 44) : Math.max(hsl.l, 62);
    const accent = `hsl(${hsl.h} ${sat}% ${accL}%)`;
    const hover = `hsl(${hsl.h} ${sat}% ${light ? Math.max(accL - 9, 20) : Math.min(accL + 9, 85)}%)`;
    const vars = {
      'accent-primary': accent,
      'accent-primary-hover': hover,
      'accent-secondary': `hsl(${(hsl.h + 28) % 360} ${Math.round(sat * 0.75)}% ${light ? 48 : 64}%)`,
      'accent-glow': `hsl(${hsl.h} ${sat}% ${accL}% / ${light ? 0.22 : 0.28})`,
      'border-accent': accent,
      'border-active': hover,
      'badge-bg': light ? `hsl(${hsl.h} 70% 92%)` : `hsl(${hsl.h} ${Math.round(sat * 0.5)}% 19%)`,
      'badge-text': hover,
      'badge-border': light ? `hsl(${hsl.h} 60% 78%)` : `hsl(${hsl.h} ${Math.round(sat * 0.4)}% 33%)`,
      'color-pinned': accent,
      'text-on-accent': accL >= 58 ? '#10131A' : '#FFFFFF'
    };

    if (cfg.all) {
      // Tiñe también fondos y superficies con la misma receta de los colores del sistema
      const pal = solidPalette({ h: hsl.h, s: sat }, light ? 'light' : 'dark');
      Object.keys(pal).forEach((k) => { if (!(k in vars)) vars[k] = pal[k]; });
      htmlEl.setAttribute('data-accent-all', 'on');
    }
    Object.entries(vars).forEach(([k, v]) => { htmlEl.style.setProperty(`--${k}`, v); appliedAccentVars.push(k); });
    htmlEl.setAttribute('data-accent', cfg.key || 'custom');
  }

  /** cfg: { color, key, all } o null para volver al color del tema. */
  const setAccent = (cfg) => {
    const next = cfg === null ? { color: null, key: null, all: getAccent().all } : { ...getAccent(), ...cfg };
    try { localStorage.setItem(ACCENT_KEY, JSON.stringify(next)); } catch (err) { /* sin almacenamiento */ }
    applyAccent();
    restartBackgroundAnimation();
    window.dispatchEvent(new CustomEvent('accentChanged', { detail: next }));
    return next;
  };

  const LIGHT_THEMES = ['light', 'sunset', 'sakura', 'lavender', 'mint', 'autumn', 'snow'];
  function isLightTheme(id) {
    return LIGHT_THEMES.includes(id) || /^s-.+-light$/.test(id);
  }

  /** Convierte el tema guardado en una nota ("s-rojo" o un id de tema) al id real a aplicar. */
  function resolveNoteTheme(value) {
    if (!value) return null;
    if (/^s-[a-z]+$/.test(value)) return `${value}-${isLightTheme(currentThemeId || htmlEl.getAttribute('data-theme') || 'light') ? 'light' : 'dark'}`;
    return THEMES.some(t => t.id === value) ? value : null;
  }

  const BG_EFFECTS = [
    { id: 'auto', name: 'Automático del tema', desc: 'Usa la animación nativa de cada tema' },
    { id: 'none', name: 'Sólido limpio', desc: 'Sin animación de fondo' },
    { id: 'particles', name: 'Partículas flotantes', desc: 'Esferas suaves en movimiento' },
    { id: 'stars', name: 'Cielo estrellado', desc: 'Estrellas parpadeantes' },
    { id: 'grid', name: 'Cuadrícula Neón', desc: 'Red geométrica en perspectiva' },
    { id: 'waves', name: 'Ondas fluidas', desc: 'Líneas ondulantes suaves' },
    { id: 'fireflies', name: 'Luciérnagas', desc: 'Destellos orgánicos errantes' },
    { id: 'rain', name: 'Lluvia Digital', desc: 'Cascada estilo Matrix' },
    { id: 'sakura', name: 'Pétalos cayendo', desc: 'Caída suave diagonal' },
    { id: 'dots', name: 'Puntos minimalistas', desc: 'Matriz de puntos sutil' },
    { id: 'snow', name: 'Nevada', desc: 'Copos cayendo suavemente' },
    { id: 'leaves', name: 'Hojas de otoño', desc: 'Hojas girando al caer' },
    { id: 'bubbles', name: 'Burbujas', desc: 'Burbujas que suben' },
    { id: 'aurora', name: 'Aurora boreal', desc: 'Cortinas de luz ondulantes' },
    { id: 'embers', name: 'Brasas', desc: 'Chispas que ascienden' },
    { id: 'pulse', name: 'Pulso radial', desc: 'Anillos expansivos sutiles' }
  ];

  let currentThemeId = null; // se actualiza al instante, aunque la transición visual tarde
  let animFrameId = null;
  let canvasEl = null;
  let ctx = null;
  let effectState = [];
  let activeResolvedEffect = 'none';
  let customPageBgUrl = null;

  const getThemeMeta = (id) => THEMES.find(t => t.id === id) || THEMES[0];

  const getInitialTheme = () => {
    const saved = localStorage.getItem(THEME_KEY) || localStorage.getItem('keep_notes_theme');
    return THEMES.some(t => t.id === saved) ? saved : 'light';
  };

  const getBgEffectSetting = () => {
    const saved = localStorage.getItem(BG_EFFECT_KEY);
    return BG_EFFECTS.some(e => e.id === saved) ? saved : 'auto';
  };

  const getBgDim = () => {
    const val = parseInt(localStorage.getItem(BG_DIM_KEY), 10);
    return Number.isFinite(val) ? Math.min(85, Math.max(0, val)) : 35;
  };

  const setBgDim = (val) => {
    const clamped = Math.min(85, Math.max(0, Number(val) || 0));
    localStorage.setItem(BG_DIM_KEY, String(clamped));
    applyCustomBackgroundLayer();
  };

  const applyCustomBackgroundLayer = () => {
    const layer = document.getElementById('bgImageLayer');
    const dimmer = document.getElementById('bgImageDimmer');
    if (!layer || !dimmer) return;

    if (customPageBgUrl) {
      layer.style.backgroundImage = `url("${customPageBgUrl}")`;
      layer.style.display = 'block';
      dimmer.style.display = 'block';
      const dimAlpha = getBgDim() / 100;
      const isLight = isLightTheme(getTheme());
      dimmer.style.backgroundColor = isLight
        ? `rgba(255, 255, 255, ${dimAlpha})`
        : `rgba(0, 0, 0, ${dimAlpha})`;
    } else {
      layer.style.backgroundImage = '';
      layer.style.display = 'none';
      dimmer.style.display = 'none';
    }
  };

  const setCustomPageBackground = (dataUrl) => {
    customPageBgUrl = dataUrl || null;
    applyCustomBackgroundLayer();
  };

  const getCustomPageBackground = () => customPageBgUrl;

  const setTheme = (themeId, clickEvent = null) => {
    const meta = getThemeMeta(themeId);
    currentThemeId = meta.id;
    const applyFn = () => {
      htmlEl.setAttribute('data-theme', meta.id);
      localStorage.setItem(THEME_KEY, meta.id);

      let metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (!metaThemeColor) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.name = 'theme-color';
        document.head.appendChild(metaThemeColor);
      }
      metaThemeColor.setAttribute('content', meta.bg);

      applyAccent();
      applyCustomBackgroundLayer();
      restartBackgroundAnimation();
      window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: meta.id } }));
    };

    if (clickEvent && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const x = clickEvent.clientX || window.innerWidth / 2;
      const y = clickEvent.clientY || window.innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(applyFn);
      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(() => {});
    } else {
      applyFn();
    }

    return meta.id;
  };

  const setBgEffect = (effectId) => {
    const valid = BG_EFFECTS.some(e => e.id === effectId) ? effectId : 'auto';
    localStorage.setItem(BG_EFFECT_KEY, valid);
    restartBackgroundAnimation();
    window.dispatchEvent(new CustomEvent('bgEffectChanged', { detail: { effect: valid } }));
  };

  const getTheme = () => currentThemeId || htmlEl.getAttribute('data-theme') || 'light';
  const getThemeLabel = (id) => getThemeMeta(id).name;

  // =========================================================================
  // MOTOR DE ANIMACIÓN DE FONDOS EN CANVAS
  // =========================================================================
  const getThemeAccentColors = () => {
    const styles = getComputedStyle(htmlEl);
    return {
      primary: styles.getPropertyValue('--accent-primary').trim() || '#00E676',
      secondary: styles.getPropertyValue('--accent-secondary').trim() || '#10B981',
      textMuted: styles.getPropertyValue('--text-muted').trim() || '#64748B'
    };
  };

  const initEffectEntities = (effect, w, h) => {
    effectState = [];
    if (effect === 'particles') {
      for (let i = 0; i < 38; i++) {
        effectState.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.5 + Math.random() * 3.5,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          a: 0.15 + Math.random() * 0.35
        });
      }
    } else if (effect === 'stars') {
      for (let i = 0; i < 85; i++) {
        effectState.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.8 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.03
        });
      }
    } else if (effect === 'fireflies') {
      for (let i = 0; i < 28; i++) {
        effectState.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 3,
          angle: Math.random() * Math.PI * 2,
          speed: 0.3 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    } else if (effect === 'rain') {
      const cols = Math.floor(w / 24);
      for (let i = 0; i < cols; i++) {
        effectState.push({
          x: i * 24 + 12,
          y: Math.random() * h,
          speed: 2 + Math.random() * 3.5,
          len: 10 + Math.random() * 18
        });
      }
    } else if (effect === 'sakura') {
      for (let i = 0; i < 30; i++) {
        effectState.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 4 + Math.random() * 5,
          vx: 0.35 + Math.random() * 0.55,
          vy: 0.7 + Math.random() * 0.9,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.03
        });
      }
    } else if (effect === 'snow') {
      for (let i = 0; i < 70; i++) {
        effectState.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.6, vy: 0.4 + Math.random() * 1.1, sway: Math.random() * Math.PI * 2 });
      }
    } else if (effect === 'leaves') {
      const ac = getThemeAccentColors();
      const cols = htmlEl.getAttribute('data-accent-all') === 'on'
        ? [ac.primary, ac.secondary, ac.primary, ac.secondary, ac.primary]
        : ['#D2691E', '#B7410E', '#E8A317', '#A0522D', '#C97B2B'];
      for (let i = 0; i < 26; i++) {
        effectState.push({ x: Math.random() * w, y: Math.random() * h, size: 7 + Math.random() * 7, vy: 0.6 + Math.random() * 1.0, sway: Math.random() * Math.PI * 2, rot: Math.random() * 6.28, vRot: (Math.random() - 0.5) * 0.05, c: cols[i % cols.length] });
      }
    } else if (effect === 'bubbles') {
      for (let i = 0; i < 34; i++) {
        effectState.push({ x: Math.random() * w, y: Math.random() * h, r: 3 + Math.random() * 9, vy: 0.3 + Math.random() * 0.9, sway: Math.random() * Math.PI * 2 });
      }
    } else if (effect === 'embers') {
      for (let i = 0; i < 40; i++) {
        effectState.push({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2, vy: 0.4 + Math.random() * 1.2, sway: Math.random() * Math.PI * 2, life: Math.random() });
      }
    } else if (effect === 'pulse') {
      for (let i = 0; i < 4; i++) {
        effectState.push({
          r: (i / 4) * Math.max(w, h) * 0.65,
          maxR: Math.max(w, h) * 0.65
        });
      }
    }
  };

  let tick = 0;
  const renderEffectFrame = () => {
    if (!canvasEl || !ctx || activeResolvedEffect === 'none') return;

    if (document.hidden) {
      animFrameId = requestAnimationFrame(renderEffectFrame);
      return;
    }

    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    tick += 1;

    const colors = getThemeAccentColors();

    if (activeResolvedEffect === 'particles') {
      ctx.fillStyle = colors.primary;
      effectState.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (activeResolvedEffect === 'stars') {
      effectState.forEach((s, idx) => {
        s.phase += s.speed;
        ctx.globalAlpha = 0.18 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = idx % 4 === 0 ? colors.primary : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (activeResolvedEffect === 'grid') {
      ctx.strokeStyle = colors.primary;
      ctx.globalAlpha = 0.08;
      ctx.lineWidth = 1;
      const step = 48;
      const offset = (tick * 0.35) % step;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = offset; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else if (activeResolvedEffect === 'waves') {
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.5;
      for (let layer = 0; layer < 3; layer++) {
        ctx.globalAlpha = 0.12 - layer * 0.03;
        ctx.beginPath();
        const baseY = h * (0.68 + layer * 0.09);
        for (let x = 0; x <= w; x += 20) {
          const y = baseY + Math.sin(x * 0.005 + tick * 0.015 + layer * 1.4) * 28;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (activeResolvedEffect === 'fireflies') {
      effectState.forEach(f => {
        f.angle += (Math.random() - 0.5) * 0.12;
        f.x += Math.cos(f.angle) * f.speed;
        f.y += Math.sin(f.angle) * f.speed;
        f.phase += 0.04;
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        if (f.y < 0) f.y = h;
        if (f.y > h) f.y = 0;
        ctx.globalAlpha = 0.15 + 0.45 * (0.5 + 0.5 * Math.sin(f.phase));
        ctx.fillStyle = colors.primary;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (activeResolvedEffect === 'rain') {
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.18;
      effectState.forEach(r => {
        r.y += r.speed;
        if (r.y > h + r.len) r.y = -r.len;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + r.len);
        ctx.stroke();
      });
    } else if (activeResolvedEffect === 'sakura') {
      const tints = htmlEl.getAttribute('data-accent-all') === 'on' ? [colors.primary, colors.primary, colors.secondary, '#FFFFFF'] : ['#F9A8D4', '#F472B6', '#FBCFE8', '#FFFFFF'];
      effectState.forEach((p, idx) => {
        p.x += p.vx + Math.sin(tick * 0.02 + idx) * 0.25;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        if (p.x > w + 15) p.x = -15;
        const s2 = p.size * 1.5;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(tick * 0.02 + idx)));
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = tints[idx % tints.length];
        ctx.beginPath();
        ctx.moveTo(0, -s2);
        ctx.bezierCurveTo(s2, -s2 * 0.9, s2 * 0.9, s2 * 0.6, 0, s2);
        ctx.bezierCurveTo(-s2 * 0.9, s2 * 0.6, -s2, -s2 * 0.9, 0, -s2);
        ctx.fill();
        ctx.restore();
      });
    } else if (activeResolvedEffect === 'snow') {
      ctx.fillStyle = '#FFFFFF';
      effectState.forEach(f => {
        f.y += f.vy; f.sway += 0.02; f.x += Math.sin(f.sway) * 0.5;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.globalAlpha = 0.55 + f.r * 0.12;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
    } else if (activeResolvedEffect === 'leaves') {
      effectState.forEach(l => {
        l.y += l.vy; l.sway += 0.025; l.x += Math.sin(l.sway) * 1.1; l.rot += l.vRot;
        if (l.y > h + 20) { l.y = -20; l.x = Math.random() * w; }
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
        ctx.globalAlpha = 0.75; ctx.fillStyle = l.c;
        ctx.beginPath();
        ctx.moveTo(0, -l.size);
        ctx.bezierCurveTo(l.size, -l.size * 0.4, l.size * 0.7, l.size * 0.9, 0, l.size);
        ctx.bezierCurveTo(-l.size * 0.7, l.size * 0.9, -l.size, -l.size * 0.4, 0, -l.size);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -l.size); ctx.lineTo(0, l.size); ctx.stroke();
        ctx.restore();
      });
    } else if (activeResolvedEffect === 'bubbles') {
      ctx.strokeStyle = colors.primary; ctx.fillStyle = colors.primary;
      effectState.forEach(b => {
        b.y -= b.vy; b.sway += 0.02; b.x += Math.sin(b.sway) * 0.6;
        if (b.y < -12) { b.y = h + 12; b.x = Math.random() * w; }
        ctx.globalAlpha = 0.35; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.18, 0, Math.PI * 2); ctx.fill();
      });
    } else if (activeResolvedEffect === 'embers') {
      ctx.fillStyle = colors.primary;
      effectState.forEach(e => {
        e.y -= e.vy; e.sway += 0.03; e.x += Math.sin(e.sway) * 0.7; e.life -= 0.003;
        if (e.y < -8 || e.life <= 0) { e.y = h + 8; e.x = Math.random() * w; e.life = 1; }
        ctx.globalAlpha = Math.max(0, e.life) * 0.7;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      });
    } else if (activeResolvedEffect === 'aurora') {
      const bands = [[colors.primary, 0.20, 0.0], [colors.secondary, 0.16, 1.7], ['#60A5FA', 0.12, 3.1]];
      bands.forEach(([col, alpha, ph], k) => {
        ctx.fillStyle = col; ctx.globalAlpha = alpha;
        ctx.beginPath();
        const baseY = h * (0.16 + k * 0.07);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += 24) {
          ctx.lineTo(x, baseY + Math.sin(x * 0.004 + tick * 0.01 + ph) * 38 + Math.sin(x * 0.011 + tick * 0.02) * 12);
        }
        for (let x = w; x >= 0; x -= 24) {
          ctx.lineTo(x, baseY + 120 + Math.sin(x * 0.006 + tick * 0.013 + ph) * 55);
        }
        ctx.closePath(); ctx.fill();
      });
    } else if (activeResolvedEffect === 'dots') {
      ctx.fillStyle = colors.primary;
      ctx.globalAlpha = 0.14;
      const gap = 36;
      const shift = Math.sin(tick * 0.01) * 4;
      for (let x = 18; x < w; x += gap) {
        for (let y = 18; y < h; y += gap) {
          ctx.beginPath();
          ctx.arc(x + shift, y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (activeResolvedEffect === 'pulse') {
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.5;
      effectState.forEach(ring => {
        ring.r += 0.65;
        if (ring.r > ring.maxR) ring.r = 10;
        ctx.globalAlpha = Math.max(0, (1 - ring.r / ring.maxR) * 0.18);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, ring.r, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    ctx.globalAlpha = 1;
    animFrameId = requestAnimationFrame(renderEffectFrame);
  };

  const restartBackgroundAnimation = () => {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    const setting = getBgEffectSetting();
    const themeMeta = getThemeMeta(getTheme());
    activeResolvedEffect = setting === 'auto' ? themeMeta.defaultEffect : setting;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      activeResolvedEffect = 'none';
    }

    if (!canvasEl) {
      canvasEl = document.getElementById('bgEffectsCanvas');
      if (canvasEl) ctx = canvasEl.getContext('2d');
    }
    if (!canvasEl || !ctx) return;

    canvasEl.width = window.innerWidth;
    canvasEl.height = window.innerHeight;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    if (activeResolvedEffect !== 'none') {
      initEffectEntities(activeResolvedEffect, canvasEl.width, canvasEl.height);
      animFrameId = requestAnimationFrame(renderEffectFrame);
    }
  };

  const init = () => {
    setTheme(getInitialTheme());
    window.addEventListener('resize', () => {
      if (canvasEl) {
        canvasEl.width = window.innerWidth;
        canvasEl.height = window.innerHeight;
        initEffectEntities(activeResolvedEffect, canvasEl.width, canvasEl.height);
      }
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        applyCustomBackgroundLayer();
        restartBackgroundAnimation();
      });
    } else {
      applyCustomBackgroundLayer();
      restartBackgroundAnimation();
    }
  };

  init();

  return {
    THEMES,
    BG_EFFECTS,
    setTheme,
    getTheme,
    getThemeLabel,
    getThemeMeta,
    ACCENTS,
    getAccent,
    setAccent,
    SOLIDS,
    isLight: () => isLightTheme(getTheme()),
    resolveNoteTheme,
    setBgEffect,
    getBgEffectSetting,
    setCustomPageBackground,
    getCustomPageBackground,
    getBgDim,
    setBgDim,
    restartBackgroundAnimation
  };
})();
