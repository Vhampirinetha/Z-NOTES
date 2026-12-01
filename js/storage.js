/**
 * CAPA DE PERSISTENCIA Y MODELO DE DATOS (storage.js)
 * Estándar: Guía Técnica de Ingeniería de Software v1.0.0 (Sebastián Vásquez Aguirre)
 * - Desacoplamiento total de la interfaz visual.
 * - IndexedDB asíncrono para almacenar notas y fotos sin límite estricto de 5MB.
 * - Saneamiento de entradas contra inyecciones XSS.
 */

const StorageService = (() => {
  const DB_NAME = 'KeepNotesDB';
  const DB_VERSION = 2;
  const STORE_NAME = 'notes';
  const SETTINGS_STORE = 'app_settings';

  let dbInstance = null;

  /**
   * Abre o inicializa la base de datos IndexedDB
   * @returns {Promise<IDBDatabase>}
   */
  const getDB = () => {
    return new Promise((resolve, reject) => {
      if (dbInstance) return resolve(dbInstance);

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('pinned', 'pinned', { unique: false });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
          db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      request.onerror = (event) => {
        console.error('Error al abrir IndexedDB:', event.target.error);
        reject(event.target.error);
      };
    });
  };

  /**
   * Sanitiza cadenas de texto para prevenir ataques XSS
   * @param {string} str
   * @returns {string}
   */
  const sanitize = (str) => {
    if (!str || typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  /**
   * Valida la estructura mínima de una nota
   * @param {Object} note 
   */
  const validateNote = (note) => {
    if (!note || typeof note !== 'object') {
      throw new Error('La nota debe ser un objeto válido.');
    }

    const hasTitle = note.title && note.title.trim().length > 0;
    const hasBody = note.body && note.body.trim().length > 0;
    const hasItems = Array.isArray(note.items) && note.items.length > 0;
    const hasImage = note.image && note.image.length > 0;
    const hasDrawing = note.drawing && Array.isArray(note.drawing.strokes) && note.drawing.strokes.length > 0;

    if (!hasTitle && !hasBody && !hasItems && !hasImage && !hasDrawing) {
      throw new Error('La nota no puede estar vacía.');
    }

    return true;
  };

  /**
   * Obtiene todas las notas almacenadas
   * @returns {Promise<Array>}
   */
  const getAllNotes = async () => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        // Ordenar por última actualización descendente
        const notes = (request.result || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        resolve(notes);
      };

      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Obtiene una nota por su ID
   * @param {string} id 
   * @returns {Promise<Object|null>}
   */
  const getNoteById = async (id) => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Guarda o actualiza una nota
   * @param {Object} noteData 
   * @returns {Promise<Object>}
   */
  const saveNote = async (noteData) => {
    validateNote(noteData);

    const now = Date.now();
    const note = {
      id: noteData.id || `note_${now}_${Math.random().toString(36).substr(2, 9)}`,
      title: (noteData.title || '').trim(),
      body: (noteData.body || '').trim(),
      type: noteData.type === 'checklist' ? 'checklist' : 'text',
      items: Array.isArray(noteData.items) ? noteData.items.map(item => ({
        id: item.id || `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        text: (item.text || '').trim(),
        done: Boolean(item.done)
      })) : [],
      image: noteData.image || null, // Base64 dataURL
      bgImage: noteData.bgImage || null, // Fondo personalizado de la nota (Base64 dataURL)
      drawing: noteData.drawing && Array.isArray(noteData.drawing.strokes) && noteData.drawing.strokes.length
        ? { strokes: noteData.drawing.strokes, grid: noteData.drawing.grid || 'none', preview: noteData.drawing.preview || null }
        : null,
      tags: Array.isArray(noteData.tags) ? [...new Set(noteData.tags.filter(t => typeof t === 'string'))].slice(0, 1023) : [],
      noteTheme: typeof noteData.noteTheme === 'string' && noteData.noteTheme ? noteData.noteTheme : null,
      pinned: Boolean(noteData.pinned),
      status: ['active', 'archived', 'trash'].includes(noteData.status) ? noteData.status : 'active',
      reminder: noteData.reminder || null, // Fecha ISO string o timestamp
      reminderNotified: Boolean(noteData.reminderNotified),
      isLocked: Boolean(noteData.isLocked),
      passwordHash: noteData.isLocked ? (noteData.passwordHash || null) : null,
      passwordType: noteData.isLocked && ['numeric', 'alpha', 'mixed'].includes(noteData.passwordType)
        ? noteData.passwordType
        : (noteData.isLocked ? 'mixed' : null),
      createdAt: noteData.createdAt || now,
      updatedAt: now
    };

    // "Editado": solo cambia cuando cambia el contenido (no al fijar, archivar o etiquetar)
    const contentSig = (n) => JSON.stringify([
      n.title, n.body, n.type,
      (n.items || []).map(it => [it.text, Boolean(it.done)]),
      n.image || null, n.bgImage || null,
      n.drawing ? (n.drawing.strokes || []).length + ':' + (n.drawing.preview || '').length : null
    ]);

    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getReq = store.get(note.id);

      getReq.onsuccess = () => {
        const prev = getReq.result;
        note.editedAt = (!prev || contentSig(prev) !== contentSig(note))
          ? now
          : (prev.editedAt || prev.updatedAt || now);
        const request = store.put(note);
        request.onsuccess = () => resolve(note);
        request.onerror = () => reject(request.error);
      };
      getReq.onerror = () => reject(getReq.error);
    });
  };

  /**
   * Elimina permanentemente una nota de la base de datos
   * @param {string} id 
   * @returns {Promise<boolean>}
   */
  const deleteNotePermanently = async (id) => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Vacía todas las notas que están en la papelera
   * @returns {Promise<number>} Cantidad de notas eliminadas
   */
  const clearTrash = async () => {
    const all = await getAllNotes();
    const trashNotes = all.filter(n => n.status === 'trash');
    const db = await getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      trashNotes.forEach(n => store.delete(n.id));

      transaction.oncomplete = () => resolve(trashNotes.length);
      transaction.onerror = () => reject(transaction.error);
    });
  };

  /**
   * Importa un lote de notas (para restaurar respaldos)
   * @param {Array} notesList 
   * @returns {Promise<number>}
   */
  const importNotesBatch = async (notesList) => {
    if (!Array.isArray(notesList)) throw new Error('Los datos de respaldo no son válidos.');

    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      let imported = 0;
      notesList.forEach(note => {
        if (note && note.id) {
          store.put(note);
          imported++;
        }
      });

      transaction.oncomplete = () => resolve(imported);
      transaction.onerror = () => reject(transaction.error);
    });
  };

  /**
   * Obtiene un ajuste almacenado en IndexedDB
   * @param {string} key
   * @returns {Promise<*>}
   */
  const getSetting = async (key) => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readonly');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result ? request.result.value : null);
      request.onerror = () => reject(request.error);
    });
  };

  /**
   * Guarda un ajuste en IndexedDB
   * @param {string} key
   * @param {*} value
   * @returns {Promise<boolean>}
   */
  const setSetting = async (key, value) => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readwrite');
      const store = transaction.objectStore(SETTINGS_STORE);
      const request = value === null || value === undefined
        ? store.delete(key)
        : store.put({ key, value });
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  };

  return {
    getAllNotes,
    getNoteById,
    saveNote,
    deleteNotePermanently,
    clearTrash,
    importNotesBatch,
    getSetting,
    setSetting,
    sanitize
  };
})();
