/**
 * ETIQUETAS (tags.js)
 * Las definiciones viven en localStorage; cada nota guarda solo los IDs en note.tags.
 * Borrar una etiqueta nunca borra notas: solo se le quita a las que la tenían.
 */
const TagService = (() => {
  const KEY = 'my_notes_tags';
  const MAX_PER_NOTE = 1023;
  const NAME_MAX = 40;

  const read = () => {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(list) ? list.filter(t => t && t.id && t.name) : [];
    } catch (err) {
      return [];
    }
  };
  const write = (list) => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (err) { /* sin almacenamiento */ }
  };
  const clean = (name) => String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const list = () => read().sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  const get = (id) => read().find(t => t.id === id) || null;
  const findByName = (name) => {
    const n = norm(clean(name));
    return read().find(t => norm(t.name) === n) || null;
  };

  /** Crea una etiqueta (o devuelve la existente con el mismo nombre). */
  const create = (name) => {
    const nm = clean(name);
    if (!nm) throw new Error('Escribe un nombre para la etiqueta.');
    const existing = findByName(nm);
    if (existing) return { tag: existing, created: false };
    const tag = { id: `tag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`, name: nm, createdAt: Date.now() };
    const all = read();
    all.push(tag);
    write(all);
    return { tag, created: true };
  };

  const rename = (id, name) => {
    const nm = clean(name);
    if (!nm) throw new Error('Escribe un nombre para la etiqueta.');
    const clash = findByName(nm);
    if (clash && clash.id !== id) throw new Error('Ya existe una etiqueta con ese nombre.');
    const all = read();
    const tag = all.find(t => t.id === id);
    if (!tag) return null;
    tag.name = nm;
    write(all);
    return tag;
  };

  const remove = (id) => write(read().filter(t => t.id !== id));

  /** Une etiquetas de un respaldo con las actuales (por id o por nombre). */
  const importAll = (incoming) => {
    if (!Array.isArray(incoming)) return 0;
    const all = read();
    let added = 0;
    incoming.forEach((t) => {
      if (!t || !t.id || !t.name) return;
      const nm = clean(t.name);
      if (!nm || all.some(x => x.id === t.id || norm(x.name) === norm(nm))) return;
      all.push({ id: t.id, name: nm, createdAt: t.createdAt || Date.now() });
      added++;
    });
    write(all);
    return added;
  };

  const count = (notes, id) => notes.filter(n => Array.isArray(n.tags) && n.tags.includes(id)).length;
  const has = (note, id) => Array.isArray(note.tags) && note.tags.includes(id);

  return { MAX_PER_NOTE, NAME_MAX, list, get, findByName, create, rename, remove, importAll, count, has, norm, all: read };
})();
