/**
 * EDITOR DE DIBUJO (draw.js)
 * Lápiz, marcador, resaltador y borrador, con fondos (cuadrado, puntos, reglas, ninguno).
 * Se guarda como trazos (para volver a editar) + una vista previa PNG para mostrar en la nota.
 */
const DrawEditor = (() => {
  const W = 1200;
  const H = 800;
  const STEP = 40; // paso de la cuadrícula en píxeles lógicos

  const COLORS = ['#111111', '#FFFFFF', '#FF5252', '#FFAB00', '#FFD600', '#00C853', '#00B0FF', '#D500F9', '#8D6E63'];
  const SIZES = {
    pen: [2, 4, 6, 9, 13, 18],
    marker: [6, 10, 14, 18, 24, 32],
    highlighter: [14, 20, 26, 34, 44, 56],
    eraser: [12, 20, 32, 48, 70, 100]
  };
  const ALPHA = { pen: 1, marker: 0.92, highlighter: 0.35, eraser: 1 };
  const GRIDS = [
    { id: 'squares', name: 'Cuadrado' },
    { id: 'dots', name: 'Puntos' },
    { id: 'rules', name: 'Reglas' },
    { id: 'none', name: 'Ninguno' }
  ];

  const ICONS = {
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5 8 12 15 19"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    redo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',
    pen: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    marker: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3l7 7-9 9H5v-7Z"/><path d="M3 21h8"/></svg>',
    highlighter: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l4 4"/><path d="M15 3l6 6-8 8-6-6Z"/><path d="M5 21h6l2-2"/></svg>',
    eraser: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20H9L3.5 14.5a2 2 0 0 1 0-2.8L12 3.2a2 2 0 0 1 2.8 0l5.7 5.7a2 2 0 0 1 0 2.8L12 20"/><path d="M8 11l6 6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>',
    caret: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>'
  };

  let overlay = null;
  let paper = null;
  let canvas = null;
  let ctx = null;
  let committed = null; // lienzo fuera de pantalla con los trazos ya terminados
  let cctx = null;
  let ops = [];
  let redoStack = [];
  let grid = 'none';
  let tool = 'pen';
  let cfg = null;
  let cur = null;
  let onSaveCb = null;
  let startedWith = false;
  let lightPaper = true;

  const defaultCfg = () => ({
    pen: { color: lightPaper ? '#111111' : '#FFFFFF', size: 4 },
    marker: { color: '#FF5252', size: 14 },
    highlighter: { color: '#FFD600', size: 26 },
    eraser: { color: '#000', size: 32 }
  });

  // ---------- dibujo de trazos ----------
  const drawStroke = (c, s) => {
    const p = s.pts;
    if (!p || p.length < 2) return;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = s.tool === 'highlighter' ? 'square' : 'round';
    c.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
    c.globalAlpha = ALPHA[s.tool] || 1;
    c.strokeStyle = s.color;
    c.fillStyle = s.color;
    c.lineWidth = s.size;
    if (p.length === 2) {
      c.beginPath();
      c.arc(p[0], p[1], s.size / 2, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length - 2; i += 2) {
        c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
      }
      c.lineTo(p[p.length - 2], p[p.length - 1]);
      c.stroke();
    }
    c.restore();
  };

  const rebuildCommitted = () => {
    cctx.clearRect(0, 0, W, H);
    ops.forEach((s) => { if (s.tool === 'clear') cctx.clearRect(0, 0, W, H); else drawStroke(cctx, s); });
  };

  const render = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(committed, 0, 0);
    if (cur) {
      // el borrador actúa sobre lo ya dibujado: se aplica en un lienzo temporal
      if (cur.tool === 'eraser') {
        const tmp = document.createElement('canvas');
        tmp.width = W; tmp.height = H;
        const t = tmp.getContext('2d');
        t.drawImage(committed, 0, 0);
        drawStroke(t, cur);
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(tmp, 0, 0);
      } else {
        drawStroke(ctx, cur);
      }
    }
  };

  const hasInk = () => {
    let last = 0;
    ops.forEach((s, i) => { if (s.tool === 'clear') last = i + 1; });
    return ops.slice(last).some(s => s.tool !== 'clear' && s.tool !== 'eraser');
  };

  const refreshButtons = () => {
    overlay.querySelector('[data-act="undo"]').disabled = ops.length === 0;
    overlay.querySelector('[data-act="redo"]').disabled = redoStack.length === 0;
    overlay.querySelectorAll('.draw-tool').forEach(t => t.classList.toggle('active', t.dataset.tool === tool));
    ['pen', 'marker', 'highlighter'].forEach((k) => {
      const dot = overlay.querySelector(`.draw-tool[data-tool="${k}"] .draw-dot`);
      if (dot) dot.style.background = cfg[k].color;
    });
  };

  // ---------- punteros ----------
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W * 10) / 10, Math.round(((e.clientY - r.top) / r.height) * H * 10) / 10];
  };

  const bindCanvas = () => {
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      UI.close();
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = point(e);
      const c = cfg[tool];
      cur = { tool, color: c.color, size: c.size, pts: [x, y] };
      render();
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      (events.length ? events : [e]).forEach((ev) => { const [x, y] = point(ev); cur.pts.push(x, y); });
      render();
    });
    const finish = () => {
      if (!cur) return;
      ops.push(cur);
      redoStack = [];
      cctx.clearRect(0, 0, W, H);
      rebuildCommitted();
      cur = null;
      render();
      refreshButtons();
    };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
  };

  // ---------- fondo (cuadrícula) ----------
  const gridCss = () => {
    const scale = paper.clientWidth / W || 1;
    const s = STEP * scale;
    paper.style.setProperty('--gstep', `${s}px`);
    paper.dataset.grid = grid;
  };

  const paintGrid = (c, w, h, bg) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    if (grid === 'none') return;
    const k = w / W;
    const s = STEP * k;
    c.strokeStyle = 'rgba(128,128,128,0.38)';
    c.fillStyle = 'rgba(128,128,128,0.55)';
    c.lineWidth = Math.max(1, k);
    if (grid === 'squares') {
      c.beginPath();
      for (let x = s; x < w; x += s) { c.moveTo(x, 0); c.lineTo(x, h); }
      for (let y = s; y < h; y += s) { c.moveTo(0, y); c.lineTo(w, y); }
      c.stroke();
    } else if (grid === 'rules') {
      c.beginPath();
      for (let y = s; y < h; y += s) { c.moveTo(0, y); c.lineTo(w, y); }
      c.stroke();
    } else if (grid === 'dots') {
      for (let x = s; x < w; x += s) for (let y = s; y < h; y += s) { c.beginPath(); c.arc(x, y, Math.max(1.2, 1.6 * k), 0, Math.PI * 2); c.fill(); }
    }
  };

  // ---------- menús de herramienta ----------
  const openToolMenu = (anchor, which) => {
    const el = document.createElement('div');
    el.className = 'draw-pop';
    const sizes = SIZES[which];
    const c = cfg[which];
    if (which !== 'eraser') {
      const row = document.createElement('div');
      row.className = 'draw-pop-row';
      COLORS.forEach((col) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `draw-swatch${c.color.toLowerCase() === col.toLowerCase() ? ' on' : ''}`;
        b.style.background = col;
        b.setAttribute('aria-label', col);
        b.addEventListener('click', () => { c.color = col; tool = which; refreshButtons(); UI.close(); });
        row.appendChild(b);
      });
      const custom = document.createElement('label');
      custom.className = 'draw-swatch draw-custom';
      custom.title = 'Color personalizado';
      custom.innerHTML = '<input type="color">';
      custom.querySelector('input').value = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#ff0000';
      custom.querySelector('input').addEventListener('input', (ev) => { c.color = ev.target.value; tool = which; refreshButtons(); });
      row.appendChild(custom);
      el.appendChild(row);
    }
    const row2 = document.createElement('div');
    row2.className = 'draw-pop-row';
    sizes.forEach((sz) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `draw-size${c.size === sz ? ' on' : ''}`;
      const d = Math.min(28, 4 + sz * (which === 'highlighter' ? 0.45 : which === 'eraser' ? 0.26 : 0.9));
      b.innerHTML = `<i style="width:${d}px;height:${d}px;${which === 'eraser' ? 'background:transparent;border:2px solid currentColor' : ''}"></i>`;
      b.setAttribute('aria-label', `Tamaño ${sz}`);
      b.addEventListener('click', () => { c.size = sz; tool = which; refreshButtons(); UI.close(); });
      row2.appendChild(b);
    });
    el.appendChild(row2);
    UI.popover(anchor, el);
  };

  const openGridMenu = (anchor) => {
    const el = document.createElement('div');
    el.className = 'draw-pop draw-grid-pop';
    GRIDS.forEach((g) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `draw-grid-opt${grid === g.id ? ' on' : ''}`;
      b.innerHTML = `<span class="draw-grid-thumb" data-grid="${g.id}"></span><span>${g.name}</span>`;
      b.addEventListener('click', () => { grid = g.id; gridCss(); UI.close(); });
      el.appendChild(b);
    });
    UI.popover(anchor, el);
  };

  // ---------- armado de la pantalla ----------
  const build = () => {
    overlay = document.createElement('div');
    overlay.id = 'drawOverlay';
    overlay.className = 'draw-overlay';
    const toolBtn = (id, label) => `
      <div class="draw-tool" data-tool="${id}">
        <button type="button" class="draw-tool-main" data-act="tool" aria-label="${label}" title="${label}">${ICONS[id]}<i class="draw-dot"></i></button>
        <button type="button" class="draw-tool-caret" data-act="menu" aria-label="Opciones de ${label.toLowerCase()}">${ICONS.caret}</button>
      </div>`;
    overlay.innerHTML = `
      <div class="draw-toolbar">
        <button type="button" class="draw-btn" data-act="back" aria-label="Guardar dibujo y volver" title="Guardar y volver">${ICONS.back}</button>
        <span class="draw-sep"></span>
        <button type="button" class="draw-btn" data-act="undo" aria-label="Deshacer" title="Deshacer (Ctrl+Z)">${ICONS.undo}</button>
        <button type="button" class="draw-btn" data-act="redo" aria-label="Rehacer" title="Rehacer (Ctrl+Y)">${ICONS.redo}</button>
        <span class="draw-sep"></span>
        ${toolBtn('eraser', 'Borrador')}
        ${toolBtn('pen', 'Lápiz')}
        ${toolBtn('marker', 'Marcador')}
        ${toolBtn('highlighter', 'Resaltador')}
        <span class="draw-sep"></span>
        <div class="draw-tool" data-tool="grid-menu">
          <button type="button" class="draw-tool-main" data-act="grid" aria-label="Fondo" title="Fondo del dibujo">${ICONS.grid}</button>
          <button type="button" class="draw-tool-caret" data-act="grid" aria-label="Opciones de fondo">${ICONS.caret}</button>
        </div>
        <span class="draw-spacer"></span>
        <button type="button" class="draw-btn" data-act="clear" aria-label="Borrar todo" title="Borrar todo">${ICONS.trash}</button>
      </div>
      <div class="draw-stage"><div class="draw-paper" data-grid="none"><canvas width="${W}" height="${H}"></canvas></div></div>`;
    document.body.appendChild(overlay);
    paper = overlay.querySelector('.draw-paper');
    canvas = overlay.querySelector('canvas');
    ctx = canvas.getContext('2d');
    committed = document.createElement('canvas');
    committed.width = W; committed.height = H;
    cctx = committed.getContext('2d');
    bindCanvas();

    overlay.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      const holder = btn.closest('.draw-tool');
      const which = holder ? holder.dataset.tool : null;
      if (act === 'back') save();
      else if (act === 'undo' && ops.length) { redoStack.push(ops.pop()); rebuildCommitted(); render(); refreshButtons(); }
      else if (act === 'redo' && redoStack.length) { ops.push(redoStack.pop()); rebuildCommitted(); render(); refreshButtons(); }
      else if (act === 'clear') {
        if (hasInk()) { ops.push({ tool: 'clear' }); redoStack = []; rebuildCommitted(); render(); refreshButtons(); }
      } else if (act === 'grid') openGridMenu(holder.querySelector('.draw-tool-main'));
      else if (act === 'tool') {
        if (tool === which) openToolMenu(btn, which); else { tool = which; refreshButtons(); }
      } else if (act === 'menu') { tool = which; refreshButtons(); openToolMenu(holder.querySelector('.draw-tool-main'), which); }
    });

    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); save(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); overlay.querySelector('[data-act="undo"]').click(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); overlay.querySelector('[data-act="redo"]').click(); }
    }, true);
    window.addEventListener('resize', () => { if (overlay.classList.contains('open')) gridCss(); });
  };

  const exportDrawing = () => {
    let last = 0;
    ops.forEach((s, i) => { if (s.tool === 'clear') last = i + 1; });
    const strokes = ops.slice(last).filter(s => s.pts && s.pts.length >= 2);
    if (!hasInk()) return null;
    const out = document.createElement('canvas');
    out.width = 600; out.height = 400;
    const oc = out.getContext('2d');
    const bg = getComputedStyle(paper).backgroundColor || '#fff';
    paintGrid(oc, 600, 400, bg);
    oc.drawImage(canvas, 0, 0, 600, 400);
    return { strokes, grid, preview: out.toDataURL('image/png') };
  };

  const save = () => {
    UI.close();
    const result = exportDrawing();
    overlay.classList.remove('open');
    document.body.classList.remove('draw-open');
    const cb = onSaveCb;
    onSaveCb = null;
    // Si había dibujo y ahora no queda tinta, se avisa con null para quitarlo
    if (cb) cb(result, startedWith);
  };

  /** Abre el editor. drawing: { strokes, grid } o null. onSave(drawing|null). */
  const open = (drawing, onSave) => {
    if (!overlay) build();
    lightPaper = typeof ThemeManager !== 'undefined' && ThemeManager.isLight ? ThemeManager.isLight() : true;
    cfg = defaultCfg();
    tool = 'pen';
    cur = null;
    redoStack = [];
    ops = drawing && Array.isArray(drawing.strokes) ? drawing.strokes.map(s => ({ ...s })) : [];
    grid = drawing && drawing.grid ? drawing.grid : 'none';
    startedWith = Boolean(drawing && ops.length);
    onSaveCb = onSave;
    overlay.classList.add('open');
    document.body.classList.add('draw-open');
    requestAnimationFrame(() => { gridCss(); rebuildCommitted(); render(); refreshButtons(); });
  };

  const isOpen = () => Boolean(overlay && overlay.classList.contains('open'));

  return { open, isOpen, GRIDS };
})();
