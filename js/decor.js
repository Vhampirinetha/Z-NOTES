/**
 * AMBIENTACIÓN POR TEMA (decor.js)
 * - Ilustraciones SVG generadas por código (sin imágenes externas) que cambian con cada tema.
 * - Los colores salen de variables CSS (--d-*) definidas en css/decor.css, así siguen la paleta.
 * - Se puede apagar desde Ajustes (se recuerda en localStorage).
 */
const ThemeDecor = (() => {
  const KEY = 'my_notes_decor';
  const htmlEl = document.documentElement;
  let seed = 1;
  let uid = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const S = (w, h, body, extra = '') => `<svg viewBox="0 0 ${w} ${h}" ${extra} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const bez = (a, b, c, t) => [
    (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
    (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]
  ];

  // ---------- piezas ----------
  const blossom = (x, y, r, rot, fill) => {
    let p = '';
    for (let i = 0; i < 5; i++) p += `<ellipse cy="${-r * 0.85}" rx="${r * 0.62}" ry="${r * 0.85}" transform="rotate(${i * 72})"/>`;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" fill="${fill}">${p}<circle r="${r * 0.26}" fill="var(--d-core)"/></g>`;
  };
  const leaf = (x, y, r, rot, fill) =>
    `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" fill="${fill}" d="M0 ${-r * 1.3} C${r * 1.1} ${-r * 0.5} ${r * 0.9} ${r} 0 ${r * 1.3} C${-r * 0.9} ${r} ${-r * 1.1} ${-r * 0.5} 0 ${-r * 1.3}Z"/>`;

  const branch = (kind) => {
    seed = 7;
    const limbs = [
      [[600, 8], [430, 40], [250, 200], 7],
      [[430, 62], [370, 72], [310, 40], 3.5],
      [[340, 130], [280, 152], [222, 118], 3],
      [[262, 190], [232, 262], [150, 292], 3.5],
      [[520, 30], [540, 100], [500, 170], 3]
    ];
    let wood = '';
    let fl = '';
    limbs.forEach(([a, b, c, sw]) => {
      wood += `<path d="M${a} Q${b} ${c}" stroke="var(--d-wood)" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
      const n = Math.round(sw * 3.4) + 3;
      for (let i = 0; i < n; i++) {
        const [x, y] = bez(a, b, c, 0.2 + 0.8 * i / (n - 1));
        const px = x + (rnd() - 0.5) * 36;
        const py = y + (rnd() - 0.5) * 36;
        const r = 8 + rnd() * 9;
        const col = `var(--d-b${1 + Math.floor(rnd() * 3)})`;
        fl += kind === 'leaf' ? leaf(px, py, r * 0.9, rnd() * 360, col) : blossom(px, py, r, rnd() * 72, col);
      }
    });
    return S(600, 330, wood + fl);
  };

  const pagoda = () => {
    let g = '<rect x="140" y="392" width="120" height="14" fill="var(--d-pag)"/>';
    let y = 392;
    for (let i = 0; i < 5; i++) {
      const w = 150 - i * 22;
      const bh = 36 - i * 2;
      const top = y - bh;
      g += `<rect x="${200 - w * 0.3}" y="${top}" width="${w * 0.6}" height="${bh}" fill="var(--d-pag)"/>`;
      g += `<path d="M${200 - w / 2 - 16} ${top + 6} Q${200 - w / 2 + 4} ${top + 2} ${200 - w / 4} ${top - 14} L${200 + w / 4} ${top - 14} Q${200 + w / 2 - 4} ${top + 2} ${200 + w / 2 + 16} ${top + 6} Q200 ${top + 12} ${200 - w / 2 - 16} ${top + 6}Z" fill="var(--d-pag2)"/>`;
      y = top - 12;
    }
    g += `<rect x="198" y="${y - 40}" width="4" height="46" fill="var(--d-pag)"/>`;
    return S(400, 410, g);
  };

  const clouds = () => {
    const c = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="var(--d-cloud)"><ellipse cx="0" cy="0" rx="60" ry="22"/><ellipse cx="-34" cy="-14" rx="32" ry="20"/><ellipse cx="14" cy="-22" rx="38" ry="26"/><ellipse cx="46" cy="-6" rx="30" ry="18"/></g>`;
    return S(520, 140, c(110, 90, 1) + c(340, 70, 1.2) + c(470, 110, 0.7));
  };

  const hills = (layers, amp, h = 260, pre = 'h') => {
    let body = '';
    for (let l = 0; l < layers; l++) {
      const base = h * (0.3 + l * 0.24);
      let d = `M0 ${h} L0 ${base}`;
      for (let x = 0; x <= 1600; x += 40) {
        d += ` L${x} ${(base + Math.sin(x * 0.004 * (1 + l * 0.3) + l * 2) * amp * (1 - l * 0.15) + Math.sin(x * 0.011 + l) * amp * 0.25).toFixed(1)}`;
      }
      body += `<path d="${d} L1600 ${h}Z" fill="var(--d-${pre}${l + 1})"/>`;
    }
    return S(1600, h, body, 'preserveAspectRatio="none"');
  };

  const mountains = (layers, snow) => {
    seed = 11;
    let body = '';
    for (let l = 0; l < layers; l++) {
      let pts = '0,300';
      let caps = '';
      for (let x = -60 + l * 90; x < 1700; x += 200 + rnd() * 90) {
        const py = 70 + rnd() * 120 + l * 35;
        const px = x + 110;
        pts += ` ${x},300 ${px},${py.toFixed(0)}`;
        if (snow && l === 0) caps += `<polygon points="${px},${py.toFixed(0)} ${px - 34},${(py + 44).toFixed(0)} ${px - 12},${(py + 36).toFixed(0)} ${px},${(py + 52).toFixed(0)} ${px + 14},${(py + 36).toFixed(0)} ${px + 34},${(py + 44).toFixed(0)}" fill="var(--d-snow)"/>`;
      }
      body += `<polygon points="${pts} 1700,300" fill="var(--d-m${l + 1})"/>${caps}`;
    }
    return S(1600, 300, body, 'preserveAspectRatio="none"');
  };

  const pines = (n) => {
    seed = 5;
    let b = '';
    for (let i = 0; i < n; i++) {
      const x = i * (1600 / n) + rnd() * 30;
      const h = 90 + rnd() * 120;
      const w = h * 0.42;
      let t = `<rect x="${x - 3}" y="${300 - h * 0.18}" width="6" height="${h * 0.18}" fill="var(--d-pine${i % 2 + 1})"/>`;
      for (let k = 0; k < 3; k++) {
        const top = 300 - h + k * h * 0.26;
        const hw = w * (0.45 + k * 0.28);
        t += `<polygon points="${x},${top.toFixed(0)} ${(x - hw).toFixed(0)},${(top + h * 0.5).toFixed(0)} ${(x + hw).toFixed(0)},${(top + h * 0.5).toFixed(0)}" fill="var(--d-pine${i % 2 + 1})"/>`;
      }
      b += t;
    }
    return S(1600, 300, b, 'preserveAspectRatio="none"');
  };

  const city = (sd) => {
    seed = sd;
    let b = '';
    let x = 0;
    while (x < 1600) {
      const w = 50 + rnd() * 70;
      const h = 80 + rnd() * 200;
      b += `<rect x="${x.toFixed(0)}" y="${(300 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="var(--d-city)"/>`;
      for (let wy = 300 - h + 12; wy < 290; wy += 20) {
        for (let wx = x + 8; wx < x + w - 10; wx += 16) {
          if (rnd() < 0.26) b += `<rect class="win" style="animation-delay:${(rnd() * 5).toFixed(1)}s" x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="8" fill="var(--d-win)"/>`;
        }
      }
      x += w + rnd() * 8;
    }
    return S(1600, 300, b, 'preserveAspectRatio="none"');
  };

  const sun = () => S(300, 300, '<circle cx="150" cy="150" r="148" fill="var(--d-sun2)"/><circle cx="150" cy="150" r="104" fill="var(--d-sun)"/>');
  const moon = () => S(240, 240, '<circle cx="120" cy="120" r="116" fill="var(--d-sun2)"/><circle cx="120" cy="120" r="66" fill="var(--d-moon)"/><circle cx="100" cy="104" r="12" fill="var(--d-sun2)"/><circle cx="138" cy="136" r="9" fill="var(--d-sun2)"/><circle cx="132" cy="96" r="6" fill="var(--d-sun2)"/>');
  const synthSun = () => {
    const id = `sw${uid++}`;
    let strips = '';
    for (let i = 0; i < 7; i++) strips += `<rect x="0" y="${130 + i * 24}" width="300" height="${3 + i * 2.2}" fill="#000"/>`;
    return S(300, 300, `<mask id="${id}"><rect width="300" height="300" fill="#fff"/>${strips}</mask><circle cx="150" cy="150" r="140" fill="var(--d-sun)" mask="url(#${id})"/>`);
  };
  const planet = () => S(420, 300, '<ellipse cx="210" cy="150" rx="200" ry="40" fill="none" stroke="var(--d-ring)" stroke-width="10" transform="rotate(-18 210 150)"/><circle cx="210" cy="150" r="82" fill="var(--d-planet)"/><circle cx="186" cy="128" r="14" fill="var(--d-sun2)"/><circle cx="238" cy="178" r="20" fill="var(--d-sun2)"/><path d="M12 142 Q210 190 408 134" fill="none" stroke="var(--d-ring)" stroke-width="10" transform="rotate(-18 210 150)" stroke-dasharray="190 400" stroke-dashoffset="-210"/>');
  const birds = () => { const v = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 Q8 -9 16 0 Q24 -9 32 0" fill="none" stroke="var(--d-bird)" stroke-width="2.4" stroke-linecap="round"/>`; return S(220, 90, v(10, 40, 1.2) + v(80, 20, 1) + v(140, 55, 0.8) + v(60, 66, 0.7)); };
  const rays = () => S(800, 500, '<polygon points="250,0 330,0 120,500 0,500" fill="var(--d-ray)"/><polygon points="430,0 480,0 360,500 250,500" fill="var(--d-ray)"/><polygon points="560,0 640,0 640,500 520,500" fill="var(--d-ray)"/>');
  const cup = () => S(300, 330, '<path class="steam" d="M110 90 Q95 60 112 36 Q128 12 110 -10" fill="none" stroke="var(--d-steam)" stroke-width="7" stroke-linecap="round"/><path class="steam" style="animation-delay:.9s" d="M160 100 Q145 66 162 42 Q178 18 160 -6" fill="none" stroke="var(--d-steam)" stroke-width="7" stroke-linecap="round"/><path class="steam" style="animation-delay:1.7s" d="M208 90 Q194 62 210 38 Q226 14 208 -8" fill="none" stroke="var(--d-steam)" stroke-width="7" stroke-linecap="round"/><path d="M70 130 H250 L236 270 Q232 300 200 300 H120 Q88 300 84 270Z" fill="var(--d-cup)"/><path d="M250 150 Q300 150 296 200 Q292 250 238 252" fill="none" stroke="var(--d-cup)" stroke-width="14"/><ellipse cx="160" cy="310" rx="130" ry="14" fill="var(--d-cup)" opacity=".7"/>');

  // ---------- escenas: [svg, estilo css, clase de animación] ----------
  const TR = 'top:0;right:0;width:min(38vw,540px)';
  const BL = 'bottom:0;left:0;width:min(40vw,560px)';
  const FLOOR = 'bottom:0;left:0;width:100%';
  const SCENES = {
    light: () => [[sun(), 'top:7vh;left:5vw;width:14vw', 'a-pulse'], [clouds(), 'top:10vh;right:8vw;width:26vw', 'a-drift'], [hills(3, 40), `${FLOOR};height:30vh`, '']],
    sunset: () => [[sun(), 'bottom:14vh;left:50%;margin-left:-15vw;width:30vw', 'a-pulse'], [birds(), 'top:14vh;left:14vw;width:14vw', 'a-fly'], [clouds(), 'top:8vh;right:10vw;width:24vw', 'a-drift'], [hills(3, 46), `${FLOOR};height:34vh`, '']],
    dark: () => [[moon(), 'top:7vh;right:7vw;width:13vw', 'a-pulse'], [mountains(2), `${FLOOR};height:30vh`, '']],
    ocean: () => [[rays(), 'top:0;left:8vw;width:46vw', 'a-sway2'], [hills(3, 26, 220, 'w'), `${FLOOR};height:26vh`, 'a-wave']],
    forest: () => [[moon(), 'top:6vh;right:9vw;width:12vw', 'a-pulse'], [pines(26), `${FLOOR};height:34vh`, ''], [pines(16), `${FLOOR};height:22vh;opacity:.8`, 'a-sway3']],
    cyberpunk: () => [[moon(), 'top:6vh;right:8vw;width:11vw', 'a-pulse'], [city(21), `${FLOOR};height:36vh`, '']],
    sakura: () => [[sun(), 'top:9vh;right:5vw;width:30vw', 'a-pulse'], [clouds(), 'bottom:2vh;left:4vw;width:30vw', 'a-drift'], [pagoda(), 'bottom:0;right:3vw;width:min(24vw,330px)', ''], [branch('blossom'), TR, 'a-sway'], [branch('blossom'), BL, 'a-sway2 flip-xy']],
    nordic: () => [[mountains(2, true), `${FLOOR};height:34vh`, ''], [hills(1, 30), `${FLOOR};height:14vh`, '']],
    coffee: () => [[cup(), 'bottom:0;right:3vw;width:min(20vw,290px)', ''], [clouds(), 'top:9vh;left:6vw;width:22vw', 'a-drift']],
    crimson: () => [[moon(), 'top:6vh;right:8vw;width:15vw', 'a-pulse'], [mountains(2), `${FLOOR};height:30vh`, '']],
    lavender: () => [[branch('blossom'), TR, 'a-sway'], [clouds(), 'top:12vh;left:6vw;width:24vw', 'a-drift'], [hills(3, 40), `${FLOOR};height:30vh`, '']],
    matrix: () => [[city(33), `${FLOOR};height:34vh;opacity:.55`, '']],
    gold: () => [[moon(), 'top:6vh;right:8vw;width:14vw', 'a-pulse'], [mountains(2), `${FLOOR};height:30vh`, '']],
    mint: () => [[sun(), 'top:8vh;right:7vw;width:13vw', 'a-pulse'], [clouds(), 'top:14vh;left:8vw;width:24vw', 'a-drift'], [hills(3, 36), `${FLOOR};height:30vh`, '']],
    galaxy: () => [[planet(), 'bottom:6vh;left:3vw;width:min(26vw,380px)', 'a-float'], [moon(), 'top:6vh;right:8vw;width:10vw', 'a-pulse']],
    synthwave: () => [[synthSun(), 'bottom:12vh;left:50%;margin-left:-16vw;width:32vw', 'a-pulse'], [city(44), `${FLOOR};height:30vh`, '']],
    autumn: () => [[sun(), 'top:8vh;left:6vw;width:15vw', 'a-pulse'], [branch('leaf'), TR, 'a-sway'], [branch('leaf'), BL, 'a-sway2 flip-xy'], [hills(3, 42), `${FLOOR};height:28vh`, '']],
    aurora: () => [[moon(), 'top:7vh;right:8vw;width:9vw', 'a-pulse'], [mountains(2, true), `${FLOOR};height:32vh`, ''], [pines(22), `${FLOOR};height:22vh`, 'a-sway3']],
    snow: () => [[clouds(), 'top:9vh;left:8vw;width:26vw', 'a-drift'], [mountains(2, true), `${FLOOR};height:32vh`, ''], [pines(20), `${FLOOR};height:20vh`, 'a-sway3']],
    sakuranight: () => [[moon(), 'top:7vh;right:7vw;width:17vw', 'a-pulse'], [pagoda(), 'bottom:0;right:3vw;width:min(24vw,330px)', ''], [branch('blossom'), TR, 'a-sway'], [branch('blossom'), BL, 'a-sway2 flip-xy']]
  };

  // ---------- aplicación ----------
  let root = null;
  const ensureRoot = () => {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'themeDecor';
    root.className = 'theme-decor';
    const canvas = document.getElementById('bgEffectsCanvas');
    document.body.insertBefore(root, canvas || document.body.firstChild);
    return root;
  };

  const apply = (themeId) => {
    const holder = ensureRoot();
    const olds = [...holder.querySelectorAll('.decor-scene')];
    const build = /^s-/.test(themeId) ? () => [] : (SCENES[themeId] || SCENES.light);
    const scene = document.createElement('div');
    scene.className = 'decor-scene';
    scene.innerHTML = build().map(([svg, css, anim]) => `<div class="dp ${anim || ''}" style="${css}">${svg}</div>`).join('');
    holder.appendChild(scene);
    requestAnimationFrame(() => requestAnimationFrame(() => scene.classList.add('in')));
    olds.forEach((old) => {
      old.classList.remove('in');
      setTimeout(() => old.remove(), 800);
    });
  };

  const isEnabled = () => localStorage.getItem(KEY) !== 'off';
  const setEnabled = (on) => {
    localStorage.setItem(KEY, on ? 'on' : 'off');
    htmlEl.setAttribute('data-decor', on ? 'on' : 'off');
  };

  htmlEl.setAttribute('data-decor', isEnabled() ? 'on' : 'off');
  window.addEventListener('themeChanged', (e) => apply(e.detail.theme));

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('decorToggle');
    if (toggle) {
      toggle.checked = isEnabled();
      toggle.addEventListener('change', () => setEnabled(toggle.checked));
    }
  });

  return { apply, setEnabled, isEnabled };
})();
