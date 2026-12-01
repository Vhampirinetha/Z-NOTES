/**
 * HERRAMIENTAS DE NOTA (notetools.js)
 * - Entrada rápida: inserta fecha y/u hora con el formato elegido en Ajustes.
 * - Compartir: genera un .txt y abre la ventana de compartir del sistema.
 * - Buscar dentro de una nota: coincidencias sin distinguir mayúsculas ni tildes.
 */
const NoteTools = (() => {
  const KEY = 'my_notes_entry';
  const LOCALE = 'es-CO';

  const ENTRY_MODES = [
    { id: 'full', name: 'Fecha y hora' },
    { id: 'date', name: 'Solo fecha' },
    { id: 'time', name: 'Solo hora' },
    { id: 'day', name: 'Solo el día' }
  ];

  // ---------- Ajustes de la entrada ----------
  const getEntrySettings = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        mode: ENTRY_MODES.some(m => m.id === saved.mode) ? saved.mode : 'full',
        hour24: Boolean(saved.hour24)
      };
    } catch (err) {
      return { mode: 'full', hour24: false };
    }
  };

  const setEntrySettings = (patch) => {
    const next = { ...getEntrySettings(), ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (err) { /* sin almacenamiento */ }
    return next;
  };

  const formatEntry = (settings = getEntrySettings(), date = new Date()) => {
    const time = date.toLocaleTimeString(LOCALE, { hour: settings.hour24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !settings.hour24 });
    const fullDate = date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
    switch (settings.mode) {
      case 'date': return fullDate;
      case 'time': return time;
      case 'day': return date.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric' }).replace(',', '');
      default: return `${fullDate}, ${time}`;
    }
  };

  /** Inserta texto en el cursor de un input/textarea cuidando los espacios. */
  const insertAtCursor = (el, text) => {
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    const before = el.value.slice(0, start);
    const after = el.value.slice(end);
    const lead = before && !/\s$/.test(before) ? ' ' : '';
    const trail = /^\s/.test(after) ? '' : ' ';
    const inserted = `${lead}${text}${trail}`;
    el.value = before + inserted + after;
    const caret = before.length + inserted.length;
    el.focus();
    el.setSelectionRange(caret, caret);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };

  // ---------- Compartir ----------
  /**
   * Comparte notas como archivo .txt.
   * @returns {Promise<'shared'|'cancelled'|'downloaded'>}
   */
  const shareNotes = async (notes) => {
    const list = notes.filter(Boolean);
    const text = list.map(n => ExportService.formatNoteAsText(n)).join('\n');
    const base = list.length === 1
      ? ExportService.cleanFilename(list[0].title || 'nota')
      : `notas_${new Date().toISOString().slice(0, 10)}`;
    const filename = `${base}.txt`;
    const title = list.length === 1 ? (list[0].title || 'Nota') : `${list.length} notas`;

    try {
      const file = new File([text], filename, { type: 'text/plain' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return 'shared';
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // cualquier otro fallo: se cae a la descarga
    }

    ExportService.downloadFile(text, filename);
    return 'downloaded';
  };

  // ---------- Búsqueda dentro de una nota ----------
  // Cada unidad UTF-16 se pliega a una sola unidad para conservar los índices.
  const fold = (s) => {
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const base = s[i].normalize('NFD')[0] || s[i];
      out += (base.toLowerCase()[0] || base);
    }
    return out;
  };

  const findRanges = (text, query, limit = 500) => {
    const q = fold(query.trim());
    if (!q) return [];
    const hay = fold(text);
    const ranges = [];
    let from = 0;
    while (ranges.length < limit) {
      const idx = hay.indexOf(q, from);
      if (idx === -1) break;
      ranges.push([idx, idx + q.length]);
      from = idx + q.length;
    }
    return ranges;
  };

  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const highlightHtml = (text, ranges, current) => {
    let html = '';
    let last = 0;
    ranges.forEach(([a, b], i) => {
      html += escapeHtml(text.slice(last, a));
      html += `<mark class="find-mark${i === current ? ' current' : ''}">${escapeHtml(text.slice(a, b))}</mark>`;
      last = b;
    });
    return html + escapeHtml(text.slice(last)) + '\n';
  };

  return {
    ENTRY_MODES, getEntrySettings, setEntrySettings, formatEntry, insertAtCursor,
    shareNotes, findRanges, highlightHtml
  };
})();
