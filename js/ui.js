/**
 * AYUDAS DE INTERFAZ (ui.js): menús flotantes, confirmaciones y selector de color.
 */
const UI = (() => {
  let current = null;

  const close = () => {
    if (!current) return;
    const { el, anchor, onClose, handlers } = current;
    document.removeEventListener('pointerdown', handlers.down, true);
    document.removeEventListener('keydown', handlers.key, true);
    window.removeEventListener('resize', handlers.resize);
    window.removeEventListener('scroll', handlers.scroll, true);
    el.remove();
    if (anchor) anchor.classList.remove('popover-open');
    current = null;
    if (onClose) onClose();
  };

  const place = (el, anchor) => {
    // Si el botón desapareció (la tarjeta se volvió a dibujar), el menú se queda donde estaba
    if (!anchor || !anchor.isConnected) return;
    const a = anchor.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = Math.min(Math.max(8, a.left), window.innerWidth - w - 8);
    let top = a.bottom + 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, a.top - h - 8);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  };

  /** Abre un menú flotante pegado a un botón. Se cierra con clic fuera o Escape. */
  const popover = (anchor, el, { onClose = null } = {}) => {
    close();
    el.classList.add('ui-popover');
    document.body.appendChild(el);
    place(el, anchor);
    if (anchor) anchor.classList.add('popover-open');
    const handlers = {
      down: (e) => { if (!el.contains(e.target) && !(anchor && anchor.contains(e.target))) close(); },
      key: (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } },
      resize: close,
      scroll: (e) => { if (!el.contains(e.target)) close(); }
    };
    document.addEventListener('pointerdown', handlers.down, true);
    document.addEventListener('keydown', handlers.key, true);
    window.addEventListener('resize', handlers.resize);
    window.addEventListener('scroll', handlers.scroll, true);
    current = { el, anchor, onClose, handlers };
    return el;
  };

  const isOpen = () => Boolean(current);
  const reposition = () => { if (current) place(current.el, current.anchor); };

  /** Menú simple de acciones: items = [{ label, icon, danger, onClick }] */
  const menu = (anchor, items) => {
    const el = document.createElement('div');
    el.className = 'ui-menu';
    items.forEach((it) => {
      if (it.separator) { el.appendChild(Object.assign(document.createElement('div'), { className: 'ui-menu-sep' })); return; }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `ui-menu-item${it.danger ? ' danger' : ''}`;
      b.innerHTML = `${it.icon || ''}<span>${it.label}</span>`;
      b.addEventListener('click', () => { close(); it.onClick(); });
      el.appendChild(b);
    });
    return popover(anchor, el);
  };

  /** Confirmación propia (reemplaza a window.confirm). Devuelve Promise<boolean>. */
  const confirm = (message, { okText = 'Aceptar', danger = false, title = '' } = {}) => new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'ui-confirm-backdrop';
    wrap.innerHTML = `
      <div class="ui-confirm-box" role="dialog" aria-modal="true">
        ${title ? `<h3></h3>` : ''}
        <p></p>
        <div class="ui-confirm-actions">
          <button type="button" class="btn-secondary" data-r="0">Cancelar</button>
          <button type="button" class="btn-primary${danger ? ' danger' : ''}" data-r="1">${okText}</button>
        </div>
      </div>`;
    if (title) wrap.querySelector('h3').textContent = title;
    wrap.querySelector('p').textContent = message;
    const done = (v) => { document.removeEventListener('keydown', onKey, true); wrap.remove(); resolve(v); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); done(false); }
      if (e.key === 'Enter') { e.stopImmediatePropagation(); done(true); }
    };
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) done(false);
      const r = e.target.closest('[data-r]');
      if (r) done(r.dataset.r === '1');
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(wrap);
    wrap.querySelector('[data-r="1"]').focus();
  });

  // ---------- Tooltips flotantes (nunca los recorta un modal con overflow oculto) ----------
  const initTooltips = () => {
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
    let tip = null;
    let target = null;
    let timer = null;

    const hide = () => {
      clearTimeout(timer);
      target = null;
      if (tip) tip.classList.remove('show');
    };

    const position = (t) => {
      const r = t.getBoundingClientRect();
      const pref = t.getAttribute('data-tooltip-pos') || 'bottom';
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      let top = pref.startsWith('top') ? r.top - h - 8 : r.bottom + 8;
      if (top < 6) top = r.bottom + 8;
      if (top + h > window.innerHeight - 6) top = Math.max(6, r.top - h - 8);
      let left = r.left + r.width / 2 - w / 2;
      if (pref.endsWith('-start')) left = r.left;
      if (pref.endsWith('-end')) left = r.right - w;
      left = Math.min(Math.max(6, left), window.innerWidth - w - 6);
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    };

    const show = (t) => {
      const text = t.getAttribute('data-tooltip');
      if (!text) return;
      if (!tip) {
        tip = document.createElement('div');
        tip.className = 'ui-tooltip';
        tip.setAttribute('role', 'tooltip');
        document.body.appendChild(tip);
      }
      target = t;
      tip.textContent = text;
      position(t);
      tip.classList.add('show');
    };

    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest && e.target.closest('[data-tooltip]');
      if (!t || t === target) return;
      hide();
      timer = setTimeout(() => show(t), 120);
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target.closest && e.target.closest('[data-tooltip]');
      if (t && (!e.relatedTarget || !t.contains(e.relatedTarget))) hide();
    });
    document.addEventListener('focusin', (e) => { const t = e.target.closest && e.target.closest('[data-tooltip]'); if (t && t.matches(':focus-visible')) show(t); });
    document.addEventListener('focusout', hide);
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('keydown', hide, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
  };
  initTooltips();

  return { popover, close, isOpen, reposition, menu, confirm };
})();
