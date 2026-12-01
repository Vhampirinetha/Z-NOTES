/**
 * CONTROLADOR PRINCIPAL DE LA APLICACIÓN (app.js)
 * Estándar: Guía Técnica de Ingeniería de Software v1.0.0 (Sebastián Vásquez Aguirre)
 * - Capa de presentación desacoplada del almacenamiento.
 * - Renderizado reactivo en mosaico dinámico (Masonry).
 * - Selección múltiple de notas con botón circular ("bollita") al lado de la estrella.
 * - Las 4 opciones de acción de cada nota movidas a la barra de arriba (Contextual Action Bar).
 * - Animación fluida de cambio de tema día/noche.
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. ESTADO DE LA APLICACIÓN
  // =========================================================================
  const state = {
    notes: [],
    currentFilter: 'notes', // 'notes' | 'reminders' | 'archive' | 'trash'
    searchQuery: '',
    sidebarCollapsed: false,
    mobileSidebarOpen: false,
    selectedNoteIds: new Set(), // Set de IDs de notas seleccionadas
    animateNext: true,
    activeTagId: null,
    prevView: null,
    editSnapshot: '',
    closingEdit: false,
    popId: null,
    
    // Estado del creador rápido
    creator: {
      isExpanded: false,
      pinned: false,
      type: 'text', // 'text' | 'checklist'
      items: [],
      image: null,
      bgImage: null,
      reminder: null,
      isLocked: false,
      passwordHash: null,
      passwordType: null,
      tags: [],
      noteTheme: null,
      drawing: null
    },

    // Estado del modal de edición
    editingNote: null,

    // Estado del modal de recordatorio
    reminderTarget: null, // 'creator' | note object | 'bulk'

    // Estado de los modales de contraseña
    setPass: { target: null, type: 'mixed' }, // target: 'creator' | 'edit' | 'bulk' | note object
    unlock: { note: null, onSuccess: null },
    manage: { note: null, fromEdit: false }
  };

  // =========================================================================
  // 2. REFERENCIAS AL DOM
  // =========================================================================
  const dom = {
    // Header Normal
    headerNormal: document.getElementById('headerNormal'),
    menuToggleBtn: document.getElementById('menuToggleBtn'),
    headerSettingsBtn: document.getElementById('headerSettingsBtn'),
    headerAppsBtn: document.getElementById('headerAppsBtn'),
    syncBtn: document.getElementById('syncBtn'),
    accentGrid: document.getElementById('accentGrid'),
    accentAll: document.getElementById('accentAll'),
    accAccentCurrent: document.getElementById('accAccentCurrent'),
    searchInput: document.getElementById('searchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),

    // Barra de Selección en Header (Las 4 opciones movidas arriba)
    headerSelection: document.getElementById('headerSelection'),
    selectionCounter: document.getElementById('selectionCounter'),
    btnDeselectAll: document.getElementById('btnDeselectAll'),
    btnSelectAll: document.getElementById('btnSelectAll'),
    btnTopPin: document.getElementById('btnTopPin'),
    btnTopReminder: document.getElementById('btnTopReminder'),
    btnTopLock: document.getElementById('btnTopLock'),
    btnTopExportTxt: document.getElementById('btnTopExportTxt'),
    btnTopArchive: document.getElementById('btnTopArchive'),
    btnTopTrash: document.getElementById('btnTopTrash'),
    btnTopRestore: document.getElementById('btnTopRestore'),
    btnTopDeleteForever: document.getElementById('btnTopDeleteForever'),
    
    // Sidebar
    appSidebar: document.getElementById('appSidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    navItems: document.querySelectorAll('.sidebar-nav-item'),
    badgeNotes: document.getElementById('badgeNotes'),
    badgeReminders: document.getElementById('badgeReminders'),
    badgeLocked: document.getElementById('badgeLocked'),
    badgeArchive: document.getElementById('badgeArchive'),
    badgeTrash: document.getElementById('badgeTrash'),
    btnExportAllTxt: document.getElementById('btnExportAllTxt'),
    btnExportJson: document.getElementById('btnExportJson'),
    fileInputImport: document.getElementById('fileInputImport'),
    btnImportJson: document.getElementById('btnImportJson'),

    // Creador
    noteCreatorWrapper: document.getElementById('noteCreatorWrapper'),
    noteCreator: document.getElementById('noteCreator'),
    creatorCollapsed: document.getElementById('creatorCollapsed'),
    creatorExpanded: document.getElementById('creatorExpanded'),
    creatorTitle: document.getElementById('creatorTitle'),
    creatorBody: document.getElementById('creatorBody'),
    creatorPinBtn: document.getElementById('creatorPinBtn'),
    creatorTypeChecklistBtn: document.getElementById('creatorTypeChecklistBtn'),
    creatorImageInput: document.getElementById('creatorImageInput'),
    creatorImageBtn: document.getElementById('creatorImageBtn'),
    creatorImagePreview: document.getElementById('creatorImagePreview'),
    creatorPreviewImg: document.getElementById('creatorPreviewImg'),
    creatorRemoveImgBtn: document.getElementById('creatorRemoveImgBtn'),
    creatorReminderBtn: document.getElementById('creatorReminderBtn'),
    creatorReminderBadge: document.getElementById('creatorReminderBadge'),
    creatorReminderText: document.getElementById('creatorReminderText'),
    creatorRemoveReminderBtn: document.getElementById('creatorRemoveReminderBtn'),
    creatorChecklistContainer: document.getElementById('creatorChecklistContainer'),
    creatorNewCheckInput: document.getElementById('creatorNewCheckInput'),
    creatorAddCheckBtn: document.getElementById('creatorAddCheckBtn'),
    creatorLockBtn: document.getElementById('creatorLockBtn'),
    creatorLockBadge: document.getElementById('creatorLockBadge'),
    creatorRemoveLockBtn: document.getElementById('creatorRemoveLockBtn'),
    creatorBgBtn: document.getElementById('creatorBgBtn'),
    creatorBgInput: document.getElementById('creatorBgInput'),
    creatorBgBadge: document.getElementById('creatorBgBadge'),
    creatorRemoveBgBtn: document.getElementById('creatorRemoveBgBtn'),
    creatorSaveBtn: document.getElementById('creatorSaveBtn'),
    creatorCloseBtn: document.getElementById('creatorCloseBtn'),

    // Área de Contenido
    pinnedSection: document.getElementById('pinnedSection'),
    pinnedGrid: document.getElementById('pinnedGrid'),
    pinnedCount: document.getElementById('pinnedCount'),
    othersSection: document.getElementById('othersSection'),
    othersTitle: document.getElementById('othersTitle'),
    othersGrid: document.getElementById('othersGrid'),
    othersCount: document.getElementById('othersCount'),
    emptyState: document.getElementById('emptyState'),
    emptyStateTitle: document.getElementById('emptyStateTitle'),
    emptyStateText: document.getElementById('emptyStateText'),
    trashToolbar: document.getElementById('trashToolbar'),
    btnClearTrash: document.getElementById('btnClearTrash'),

    // Apartado de Ajustes
    settingsSection: document.getElementById('settingsSection'),
    themesGrid: document.getElementById('themesGrid'),
    btnNextTheme: document.getElementById('btnNextTheme'),
    bgEffectsGrid: document.getElementById('bgEffectsGrid'),
    btnUploadPageBg: document.getElementById('btnUploadPageBg'),
    btnRemovePageBg: document.getElementById('btnRemovePageBg'),
    pageBgFileInput: document.getElementById('pageBgFileInput'),
    pageBgPreviewWrap: document.getElementById('pageBgPreviewWrap'),
    pageBgPreviewImg: document.getElementById('pageBgPreviewImg'),
    pageBgDimSlider: document.getElementById('pageBgDimSlider'),
    pageBgDimValue: document.getElementById('pageBgDimValue'),

    // Modales
    editModal: document.getElementById('editModal'),
    editModalCloseBtn: document.getElementById('editModalCloseBtn'),
    editTitle: document.getElementById('editTitle'),
    editBody: document.getElementById('editBody'),
    editChecklistContainer: document.getElementById('editChecklistContainer'),
    editNewCheckInput: document.getElementById('editNewCheckInput'),
    editAddCheckBtn: document.getElementById('editAddCheckBtn'),
    editImagePreview: document.getElementById('editImagePreview'),
    editPreviewImg: document.getElementById('editPreviewImg'),
    editRemoveImgBtn: document.getElementById('editRemoveImgBtn'),
    editImageInput: document.getElementById('editImageInput'),
    editImageBtn: document.getElementById('editImageBtn'),
    editReminderBtn: document.getElementById('editReminderBtn'),
    editReminderBadge: document.getElementById('editReminderBadge'),
    editReminderText: document.getElementById('editReminderText'),
    editRemoveReminderBtn: document.getElementById('editRemoveReminderBtn'),
    editPinBtn: document.getElementById('editPinBtn'),
    editToggleTypeBtn: document.getElementById('editToggleTypeBtn'),
    editSaveBtn: document.getElementById('editSaveBtn'),
    editEntryBtn: document.getElementById('editEntryBtn'),
    creatorEntryBtn: document.getElementById('creatorEntryBtn'),
    editShareBtn: document.getElementById('editShareBtn'),
    editFindBtn: document.getElementById('editFindBtn'),
    editFindBar: document.getElementById('editFindBar'),
    editFindInput: document.getElementById('editFindInput'),
    editFindCount: document.getElementById('editFindCount'),
    editFindPrev: document.getElementById('editFindPrev'),
    editFindNext: document.getElementById('editFindNext'),
    editFindClose: document.getElementById('editFindClose'),
    btnTopShare: document.getElementById('btnTopShare'),
    btnTopTag: document.getElementById('btnTopTag'),
    viewToggleBtn: document.getElementById('viewToggleBtn'),
    badgeTags: document.getElementById('badgeTags'),
    tagsSection: document.getElementById('tagsSection'),
    tagFilterBar: document.getElementById('tagFilterBar'),
    tagFilterBack: document.getElementById('tagFilterBack'),
    tagFilterName: document.getElementById('tagFilterName'),
    tagFilterCount: document.getElementById('tagFilterCount'),
    tagFilterAssign: document.getElementById('tagFilterAssign'),
    tagCreateInput: document.getElementById('tagCreateInput'),
    tagCreateBtn: document.getElementById('tagCreateBtn'),
    tagSearchInput: document.getElementById('tagSearchInput'),
    tagsList: document.getElementById('tagsList'),
    tagsSummary: document.getElementById('tagsSummary'),
    creatorQuickDrawBtn: document.getElementById('creatorQuickDrawBtn'),
    creatorDrawBtn: document.getElementById('creatorDrawBtn'),
    creatorThemeBtn: document.getElementById('creatorThemeBtn'),
    creatorTagBtn: document.getElementById('creatorTagBtn'),
    creatorTagChips: document.getElementById('creatorTagChips'),
    creatorDrawingPreview: document.getElementById('creatorDrawingPreview'),
    creatorDrawingImg: document.getElementById('creatorDrawingImg'),
    creatorDrawingEdit: document.getElementById('creatorDrawingEdit'),
    creatorDrawingRemove: document.getElementById('creatorDrawingRemove'),
    editThemeBtn: document.getElementById('editThemeBtn'),
    editTagBtn: document.getElementById('editTagBtn'),
    editMoreBtn: document.getElementById('editMoreBtn'),
    editTagChips: document.getElementById('editTagChips'),
    editEditedAt: document.getElementById('editEditedAt'),
    editDrawingPreview: document.getElementById('editDrawingPreview'),
    editDrawingImg: document.getElementById('editDrawingImg'),
    editDrawingEdit: document.getElementById('editDrawingEdit'),
    editDrawingRemove: document.getElementById('editDrawingRemove'),
    editModalBox: document.querySelector('#editModal .modal-box'),
    accIllustrated: document.getElementById('accIllustrated'),
    accSolid: document.getElementById('accSolid'),
    accIllustratedCurrent: document.getElementById('accIllustratedCurrent'),
    accSolidCurrent: document.getElementById('accSolidCurrent'),
    solidModeToggle: document.getElementById('solidModeToggle'),
    solidGrid: document.getElementById('solidGrid'),
    entryModeGrid: document.getElementById('entryModeGrid'),
    entryHour24: document.getElementById('entryHour24'),
    entryPreview: document.getElementById('entryPreview'),
    editLockBtn: document.getElementById('editLockBtn'),
    editBgBtn: document.getElementById('editBgBtn'),
    editBgInput: document.getElementById('editBgInput'),
    editBgBadge: document.getElementById('editBgBadge'),
    editRemoveBgBtn: document.getElementById('editRemoveBgBtn'),

    // Modal Recordatorio
    reminderModal: document.getElementById('reminderModal'),
    reminderModalCloseBtn: document.getElementById('reminderModalCloseBtn'),
    reminderDateInput: document.getElementById('reminderDateInput'),
    reminderTimeInput: document.getElementById('reminderTimeInput'),
    btnSaveReminder: document.getElementById('btnSaveReminder'),
    btnRemoveReminderModal: document.getElementById('btnRemoveReminderModal'),

    // Modal Configurar Contraseña
    setPasswordModal: document.getElementById('setPasswordModal'),
    setPasswordModalTitle: document.getElementById('setPasswordModalTitle'),
    setPasswordCloseBtn: document.getElementById('setPasswordCloseBtn'),
    setPasswordCancelBtn: document.getElementById('setPasswordCancelBtn'),
    passwordTypeGroup: document.getElementById('passwordTypeGroup'),
    setPasswordHint: document.getElementById('setPasswordHint'),
    setPassInput: document.getElementById('setPassInput'),
    setPassConfirmInput: document.getElementById('setPassConfirmInput'),
    toggleSetPassBtn: document.getElementById('toggleSetPassBtn'),
    toggleSetPassConfirmBtn: document.getElementById('toggleSetPassConfirmBtn'),
    setPassError: document.getElementById('setPassError'),
    btnSavePassword: document.getElementById('btnSavePassword'),

    // Modal Desbloquear
    unlockModal: document.getElementById('unlockModal'),
    unlockModalTitle: document.getElementById('unlockModalTitle'),
    unlockModalSubtitle: document.getElementById('unlockModalSubtitle'),
    unlockTypeHint: document.getElementById('unlockTypeHint'),
    unlockCloseBtn: document.getElementById('unlockCloseBtn'),
    unlockCancelBtn: document.getElementById('unlockCancelBtn'),
    unlockPassInput: document.getElementById('unlockPassInput'),
    toggleUnlockPassBtn: document.getElementById('toggleUnlockPassBtn'),
    unlockPassError: document.getElementById('unlockPassError'),
    btnConfirmUnlock: document.getElementById('btnConfirmUnlock'),

    // Modal Gestionar Bloqueo
    manageLockModal: document.getElementById('manageLockModal'),
    manageLockCloseBtn: document.getElementById('manageLockCloseBtn'),
    btnChangePasswordOption: document.getElementById('btnChangePasswordOption'),
    btnRemovePasswordOption: document.getElementById('btnRemovePasswordOption'),

    // Modal Visor de Imagen
    imageViewerModal: document.getElementById('imageViewerModal'),
    imageViewerImg: document.getElementById('imageViewerImg'),
    imageViewerCloseBtn: document.getElementById('imageViewerCloseBtn'),

    // Toasts
    toastContainer: document.getElementById('toastContainer')
  };

  // =========================================================================
  // 3. UTILIDADES Y NOTIFICACIONES TOAST
  // =========================================================================
  const showToast = (message, isDanger = false) => {
    const toast = document.createElement('div');
    toast.className = `toast ${isDanger ? 'toast-danger' : ''}`;
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        ${isDanger 
          ? '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
          : '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
        }
      </svg>
      <span>${StorageService.sanitize(message)}</span>
    `;

    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  };

  /**
   * Actualiza el estado visual de la barra superior según las notas seleccionadas
   */
  const updateSelectionBar = () => {
    const count = state.selectedNoteIds.size;
    if (count > 0) {
      if (dom.headerNormal) dom.headerNormal.classList.add('hidden');
      if (dom.headerSelection) dom.headerSelection.classList.add('active');
      if (dom.selectionCounter) {
        dom.selectionCounter.textContent = `${count} seleccionada${count > 1 ? 's' : ''}`;
      }

      const isTrash = state.currentFilter === 'trash';
      if (dom.btnTopRestore) dom.btnTopRestore.style.display = isTrash ? 'inline-flex' : 'none';
      if (dom.btnTopDeleteForever) dom.btnTopDeleteForever.style.display = isTrash ? 'inline-flex' : 'none';
      if (dom.btnTopPin) dom.btnTopPin.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopLock) dom.btnTopLock.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopShare) dom.btnTopShare.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopTag) dom.btnTopTag.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopReminder) dom.btnTopReminder.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopExportTxt) dom.btnTopExportTxt.style.display = isTrash ? 'none' : 'inline-flex';
      if (dom.btnTopArchive) {
        dom.btnTopArchive.style.display = isTrash ? 'none' : 'inline-flex';
        dom.btnTopArchive.title = state.currentFilter === 'archive' ? 'Desarchivar seleccionadas' : 'Archivar seleccionadas';
      }
      if (dom.btnTopTrash) dom.btnTopTrash.style.display = isTrash ? 'none' : 'inline-flex';
    } else {
      if (dom.headerNormal) dom.headerNormal.classList.remove('hidden');
      if (dom.headerSelection) dom.headerSelection.classList.remove('active');
    }
  };

  /**
   * Convierte un archivo de imagen a Base64 con compresión ligera
   */
  const processImageFile = (file) => {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        return reject(new Error('Por favor selecciona una imagen válida.'));
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 1200;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('No se pudo procesar la imagen.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Error al leer el archivo local.'));
      reader.readAsDataURL(file);
    });
  };

  // =========================================================================
  // 4. CARGA Y SINCRONIZACIÓN DE DATOS
  // =========================================================================
  const loadNotes = async () => {
    try {
      state.notes = await StorageService.getAllNotes();
      updateBadgeCounts();
      renderApp();
    } catch (err) {
      console.error('Error al cargar notas:', err);
      showToast('Error al conectar con el almacenamiento local.', true);
    }
  };

  const updateBadgeCounts = () => {
    const active = state.notes.filter(n => n.status === 'active' && !n.isLocked);
    const locked = state.notes.filter(n => n.status === 'active' && n.isLocked);
    const reminders = state.notes.filter(n => n.status === 'active' && Boolean(n.reminder));
    const archived = state.notes.filter(n => n.status === 'archived');
    const trash = state.notes.filter(n => n.status === 'trash');

    if (dom.badgeNotes) dom.badgeNotes.textContent = active.length;
    if (dom.badgeReminders) dom.badgeReminders.textContent = reminders.length;
    if (dom.badgeLocked) dom.badgeLocked.textContent = locked.length;
    if (dom.badgeArchive) dom.badgeArchive.textContent = archived.length;
    if (dom.badgeTrash) dom.badgeTrash.textContent = trash.length;
    if (dom.badgeTags) dom.badgeTags.textContent = TagService.list().length;
  };

  // =========================================================================
  // 5. RENDERIZADO VISUAL (Mosaico Dinámico & Filtros)
  // =========================================================================
  const getFilteredNotes = () => {
    let list = [];

    switch (state.currentFilter) {
      case 'notes':
        list = state.notes.filter(n => n.status === 'active' && !n.isLocked);
        break;
      case 'locked':
        list = state.notes.filter(n => n.status === 'active' && n.isLocked);
        break;
      case 'reminders':
        list = state.notes.filter(n => n.status === 'active' && Boolean(n.reminder));
        break;
      case 'tag':
        list = state.notes.filter(n => n.status !== 'trash' && TagService.has(n, state.activeTagId));
        break;
      case 'archive':
        list = state.notes.filter(n => n.status === 'archived');
        break;
      case 'trash':
        list = state.notes.filter(n => n.status === 'trash');
        break;
      default:
        list = state.notes.filter(n => n.status === 'active' && !n.isLocked);
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase().trim();
      list = list.filter(n => {
        const titleMatch = (n.title || '').toLowerCase().includes(q)
          || (Array.isArray(n.tags) && n.tags.some(id => { const t = tagMap.get(id); return t && t.name.toLowerCase().includes(q); }));
        // El contenido de las notas privadas no se busca (solo el título)
        if (n.isLocked) return titleMatch;
        const bodyMatch = (n.body || '').toLowerCase().includes(q);
        const itemsMatch = Array.isArray(n.items) && n.items.some(item => (item.text || '').toLowerCase().includes(q));
        return titleMatch || bodyMatch || itemsMatch;
      });
    }

    return list;
  };

  const deselectAll = () => {
    state.selectedNoteIds.clear();
    updateSelectionBar();
  };

  // Animación de entrada de tarjetas (solo al cargar, cambiar de pestaña o crear una nota)
  let enterNow = false;
  let animIndex = 0;
  const animCard = (card, note) => {
    if (enterNow) {
      card.classList.add('card-enter');
      card.style.setProperty('--i', Math.min(animIndex++, 14));
    }
    if (state.popId && note && note.id === state.popId) {
      card.classList.add('card-pop');
      state.popId = null;
    }
    return card;
  };

  // =========================================================================
  // 10. v1.0: ETIQUETAS, TEMA POR NOTA, DIBUJO Y OPCIONES DE TARJETA
  // =========================================================================
  let tagMap = new Map();

  const svgIcon = (inner, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const ICON = {
    tag: svgIcon('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/>'),
    palette: svgIcon('<path d="M12 22a10 10 0 1 1 10-10c0 3-2.5 4-4.5 4H15a2 2 0 0 0-1.5 3.3c.6.8.3 2.7-1.5 2.7Z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15.5" cy="7.5" r="1.2" fill="currentColor"/>'),
    bell: svgIcon('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
    image: svgIcon('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
    archive: svgIcon('<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>'),
    unarchive: svgIcon('<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M12 17v-6M9 14l3-3 3 3"/>'),
    more: svgIcon('<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>'),
    trash: svgIcon('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/>'),
    copy: svgIcon('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    draw: svgIcon('<path d="M17 3l4 4L9 19l-5 1 1-5z"/><path d="M14 6l4 4"/><path d="M9 21c1.5-1 2.5 1 4 0s2.5 1 4 0s2.5 1 4 0"/>'),
    list: svgIcon('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>'),
    checks: svgIcon('<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'),
    pencil: svgIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')
  };

  const escapeText = (str) => StorageService.sanitize(String(str == null ? '' : str));

  const formatEdited = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const time = d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) return time;
    const opts = d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
    return `${d.toLocaleDateString('es-CO', opts)}, ${time}`;
  };
  const editedTs = (n) => n.editedAt || n.updatedAt || n.createdAt || Date.now();

  const applyNoteTheme = (el, value) => {
    const id = ThemeManager.resolveNoteTheme(value);
    if (id) el.setAttribute('data-theme', id);
    else el.removeAttribute('data-theme');
  };

  const buildTagPills = (note) => {
    const known = (Array.isArray(note.tags) ? note.tags : []).map(id => tagMap.get(id)).filter(Boolean);
    if (!known.length) return '';
    const pills = known.slice(0, 3).map(t => `<span class="tag-pill" data-action="open-tag" data-tag-id="${t.id}" title="Ver notas con «${escapeText(t.name)}»">${escapeText(t.name)}</span>`).join('');
    const more = known.length > 3 ? `<span class="tag-pill more" title="${known.slice(3).map(t => escapeText(t.name)).join(', ')}">+${known.length - 3}</span>` : '';
    return `<div class="card-tags">${pills}${more}</div>`;
  };

  const buildCardFooter = (note) => {
    let actions = '';
    if (note.status !== 'trash') {
      const b = (action, title, icon) => `<button type="button" class="card-act" data-action="${action}" title="${title}" aria-label="${title}">${icon}</button>`;
      actions = [
        note.isLocked ? '' : b('card-theme', 'Tema de esta nota', ICON.palette),
        b('card-reminder', 'Recordatorio', ICON.bell),
        b('card-tag', 'Etiquetas', ICON.tag),
        note.isLocked ? '' : b('card-image', 'Añadir imagen', ICON.image),
        b('card-archive', note.status === 'archived' ? 'Desarchivar' : 'Archivar', note.status === 'archived' ? ICON.unarchive : ICON.archive),
        b('card-more', 'Más opciones', ICON.more)
      ].join('');
    }
    return `<div class="card-footer-row"><div class="card-hover-actions">${actions}</div><div class="card-date-subtle" title="Última edición">${formatEdited(editedTs(note))}</div></div>`;
  };

  const persistNote = async (note, msg) => {
    try {
      const updated = await StorageService.saveNote(note);
      const i = state.notes.findIndex(n => n.id === updated.id);
      if (i !== -1) state.notes[i] = updated;
      updateBadgeCounts();
      renderApp();
      if (msg) showToast(msg);
      return updated;
    } catch (err) {
      showToast(err.message, true);
      return null;
    }
  };

  const persistNotes = async (notes) => {
    for (const n of notes) {
      try {
        const updated = await StorageService.saveNote(n);
        const i = state.notes.findIndex(x => x.id === updated.id);
        if (i !== -1) state.notes[i] = updated;
      } catch (err) { showToast(err.message, true); }
    }
    updateBadgeCounts();
    renderApp();
  };

  const duplicateNote = async (note) => {
    const copy = {
      ...note,
      id: undefined, createdAt: undefined, editedAt: undefined,
      title: note.title ? `${note.title} (copia)` : '',
      pinned: false, reminder: null, reminderNotified: false, status: 'active',
      items: (note.items || []).map(i => ({ text: i.text, done: i.done }))
    };
    try {
      const saved = await StorageService.saveNote(copy);
      state.popId = saved.id;
      state.notes.unshift(saved);
      updateBadgeCounts();
      renderApp();
      showToast('Copia creada');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const pickImageFile = () => new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.addEventListener('change', () => resolve(input.files[0] || null));
    input.click();
  });

  // --- Selector de tema para una nota ---
  const openNoteThemePicker = (anchor, current, onPick) => {
    const el = document.createElement('div');
    el.className = 'theme-picker';
    el.innerHTML = '<h4>Colores del sistema</h4><div class="swatch-row" data-row="solid"></div><h4>Temas</h4><div class="swatch-row" data-row="themes"></div>';
    const solidRow = el.querySelector('[data-row="solid"]');
    const themeRow = el.querySelector('[data-row="themes"]');
    const mk = (row, { value, title, style, cls }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `swatch ${cls || ''}${(current || null) === value ? ' on' : ''}`;
      b.title = title;
      b.setAttribute('aria-label', title);
      if (style) b.setAttribute('style', style);
      b.addEventListener('click', () => { UI.close(); onPick(value); });
      row.appendChild(b);
      return b;
    };
    const none = mk(solidRow, { value: null, title: 'Sin tema propio (usa el tema de la app)', cls: 'none' });
    none.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/></svg>';
    ThemeManager.SOLIDS.forEach(c => mk(solidRow, { value: `s-${c.key}`, title: c.name, style: `background: hsl(${c.h} ${c.s}% 52%)` }));
    ThemeManager.THEMES.filter(t => t.group !== 'solid').forEach(t => mk(themeRow, { value: t.id, title: t.name, cls: 'swatch-two', style: `--sw-bg:${t.bg};--sw-ac:${t.accent}` }));
    UI.popover(anchor, el);
  };

  // --- Selector de etiquetas (sirve para una nota, el creador o varias notas) ---
  const openTagPicker = (anchor, targets, onChange) => {
    const el = document.createElement('div');
    el.className = 'tag-picker';
    el.innerHTML = `<h4>${targets.length > 1 ? `Etiquetas para ${targets.length} notas` : 'Etiquetas de la nota'}</h4>
      <input type="text" placeholder="Buscar o crear etiqueta..." maxlength="40" autocomplete="off"><div class="tag-picker-list"></div>`;
    const input = el.querySelector('input');
    const list = el.querySelector('.tag-picker-list');
    const has = (t, id) => Array.isArray(t.tags) && t.tags.includes(id);
    const stateOf = (id) => {
      const n = targets.filter(t => has(t, id)).length;
      return n === 0 ? 'none' : (n === targets.length ? 'all' : 'some');
    };

    const toggle = async (id, add) => {
      if (add) {
        const blocked = targets.filter(t => !has(t, id) && (t.tags || []).length >= TagService.MAX_PER_NOTE);
        if (blocked.length) {
          showToast(`Una nota no puede tener más de ${TagService.MAX_PER_NOTE} etiquetas`, true);
          render();
          return;
        }
        targets.forEach((t) => { t.tags = t.tags || []; if (!t.tags.includes(id)) t.tags.push(id); });
      } else {
        targets.forEach((t) => { t.tags = (t.tags || []).filter(x => x !== id); });
      }
      if (onChange) await onChange();
      render();
    };

    const createAndAssign = async () => {
      try {
        const { tag } = TagService.create(input.value);
        input.value = '';
        updateBadgeCounts();
        await toggle(tag.id, true);
      } catch (err) { showToast(err.message, true); }
    };

    function render() {
      const q = TagService.norm(input.value.trim());
      const all = TagService.list();
      const matches = all.filter(t => !q || TagService.norm(t.name).includes(q));
      const LIMIT = 150;
      list.innerHTML = '';
      matches.slice(0, LIMIT).forEach((t) => {
        const row = document.createElement('label');
        row.className = 'tag-pick-row';
        const st = stateOf(t.id);
        row.innerHTML = '<input type="checkbox"><span></span>';
        const cb = row.querySelector('input');
        cb.checked = st === 'all';
        cb.indeterminate = st === 'some';
        row.querySelector('span').textContent = t.name;
        cb.addEventListener('change', () => toggle(t.id, cb.checked));
        list.appendChild(row);
      });
      if (matches.length > LIMIT) {
        list.insertAdjacentHTML('beforeend', `<div class="tag-pick-hint">Mostrando ${LIMIT} de ${matches.length}. Sigue escribiendo para filtrar.</div>`);
      }
      const typed = input.value.trim();
      if (typed && !all.some(t => TagService.norm(t.name) === q)) {
        const row = document.createElement('div');
        row.className = 'tag-pick-row tag-pick-create';
        row.textContent = `＋ Crear «${typed}»`;
        row.addEventListener('click', createAndAssign);
        list.appendChild(row);
      }
      if (!all.length && !typed) {
        list.innerHTML = '<div class="tag-pick-hint">Aún no tienes etiquetas. Escribe un nombre arriba para crear la primera.</div>';
      }
      UI.reposition();
    }

    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const typed = input.value.trim();
      if (!typed) return;
      const existing = TagService.findByName(typed);
      if (existing) { input.value = ''; toggle(existing.id, stateOf(existing.id) !== 'all'); } else createAndAssign();
    });
    render();
    UI.popover(anchor, el);
    input.focus();
  };

  const renderChips = (container, target, onChange) => {
    container.innerHTML = '';
    (target.tags || []).map(id => TagService.get(id)).filter(Boolean).forEach((t) => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.innerHTML = '<span></span><button type="button" aria-label="Quitar etiqueta">✕</button>';
      chip.querySelector('span').textContent = t.name;
      chip.querySelector('button').addEventListener('click', () => {
        target.tags = target.tags.filter(x => x !== t.id);
        renderChips(container, target, onChange);
        if (onChange) onChange();
      });
      container.appendChild(chip);
    });
  };

  // --- Dibujo ---
  const showDrawing = (box, img, drawing) => {
    box.style.display = drawing && drawing.preview ? 'block' : 'none';
    img.src = drawing && drawing.preview ? drawing.preview : '';
  };
  const refreshCreatorExtras = () => {
    showDrawing(dom.creatorDrawingPreview, dom.creatorDrawingImg, state.creator.drawing);
    renderChips(dom.creatorTagChips, state.creator);
    applyNoteTheme(dom.noteCreator, state.creator.noteTheme);
  };
  function refreshEditExtras() {
    const note = state.editingNote;
    if (!note) return;
    showDrawing(dom.editDrawingPreview, dom.editDrawingImg, note.drawing);
    renderChips(dom.editTagChips, note);
    applyNoteTheme(dom.editModalBox, note.noteTheme);
    dom.editEditedAt.textContent = `Editado: ${formatEdited(editedTs(note))}`;
  }

  const openDrawingFor = (current, apply) => {
    DrawEditor.open(current, (drawing, had) => {
      if (drawing) apply(drawing);
      else if (had) apply(null);
    });
  };

  // --- Opciones al pasar el cursor sobre una tarjeta ---
  const handleCardAction = async (action, btn, note) => {
    if (action === 'card-theme') {
      openNoteThemePicker(btn, note.noteTheme, async (value) => { note.noteTheme = value; await persistNote(note); });
    } else if (action === 'card-reminder') {
      openReminderModal(note);
    } else if (action === 'card-tag') {
      openTagPicker(btn, [note], () => persistNotes([note]));
    } else if (action === 'card-image') {
      const file = await pickImageFile();
      if (!file) return;
      try {
        note.image = await processImageFile(file);
        await persistNote(note, 'Imagen añadida');
      } catch (err) { showToast(err.message, true); }
    } else if (action === 'card-archive') {
      const archiving = note.status !== 'archived';
      note.status = archiving ? 'archived' : 'active';
      await persistNote(note, archiving ? 'Nota archivada' : 'Nota desarchivada');
    } else if (action === 'card-more') {
      const items = [{ label: 'Agregar etiqueta', icon: ICON.tag, onClick: () => openTagPicker(btn, [note], () => persistNotes([note])) }];
      if (!note.isLocked) {
        items.push({ label: note.drawing ? 'Editar dibujo' : 'Agregar dibujo', icon: ICON.draw, onClick: () => openDrawingFor(note.drawing, async (d) => { note.drawing = d; await persistNote(note, d ? 'Dibujo guardado' : 'Dibujo quitado'); }) });
      }
      items.push({ label: 'Hacer una copia', icon: ICON.copy, onClick: () => duplicateNote(note) });
      items.push({ separator: true });
      items.push({ label: 'Enviar a la papelera', icon: ICON.trash, danger: true, onClick: async () => { note.status = 'trash'; await persistNote(note, 'Nota enviada a la papelera'); } });
      UI.menu(btn, items);
    }
  };

  // --- Etiquetas: navegación y pantalla de gestión ---
  const goToTag = (tagId) => {
    state.activeTagId = tagId;
    state.currentFilter = 'tag';
    state.animateNext = true;
    state.selectedNoteIds.clear();
    updateSelectionBar();
    dom.navItems.forEach(n => n.classList.toggle('active', n.dataset.nav === 'tags'));
    renderApp();
  };

  const currentView = () => ({ filter: state.currentFilter, tagId: state.activeTagId });

  /** Muestra una vista (notas, archivo, etiquetas, una etiqueta, ajustes...) y marca el menú lateral. */
  const showView = (view) => {
    if (view.filter === 'tag') {
      if (view.tagId && TagService.get(view.tagId)) { goToTag(view.tagId); return; }
      view = { filter: 'tags' };
    }
    state.currentFilter = view.filter;
    state.animateNext = true;
    dom.navItems.forEach(item => item.classList.toggle('active', item.dataset.nav === view.filter));
    deselectAll();
    renderApp();
  };

  const goToTagsHome = () => {
    state.currentFilter = 'tags';
    state.animateNext = true;
    dom.navItems.forEach(n => n.classList.toggle('active', n.dataset.nav === 'tags'));
    renderApp();
  };

  const stripTagFromNotes = async (tagId) => {
    const affected = state.notes.filter(n => TagService.has(n, tagId));
    for (const n of affected) {
      n.tags = n.tags.filter(x => x !== tagId);
      try {
        const updated = await StorageService.saveNote(n);
        const i = state.notes.findIndex(x => x.id === updated.id);
        if (i !== -1) state.notes[i] = updated;
      } catch (err) { /* nota vacía u otro fallo: se omite */ }
    }
    return affected.length;
  };

  const renderTagsView = () => {
    const tags = TagService.list();
    const q = TagService.norm(dom.tagSearchInput.value.trim());
    const shown = tags.filter(t => !q || TagService.norm(t.name).includes(q));
    dom.tagsSummary.textContent = `${tags.length} etiqueta${tags.length === 1 ? '' : 's'}`;
    dom.tagsList.innerHTML = '';
    if (!shown.length) {
      dom.tagsList.innerHTML = `<div class="tags-empty">${tags.length ? 'Ninguna etiqueta coincide con tu búsqueda.' : 'Todavía no tienes etiquetas. Crea la primera arriba.'}</div>`;
      return;
    }
    shown.forEach((t, i) => {
      const count = TagService.count(state.notes.filter(n => n.status !== 'trash'), t.id);
      const row = document.createElement('div');
      row.className = 'tag-row';
      row.dataset.id = t.id;
      row.style.animationDelay = `${Math.min(i, 12) * 25}ms`;
      row.innerHTML = `
        <span class="tag-ico">${ICON.tag}</span>
        <button type="button" class="tag-name" data-act="view" title="Ver notas con esta etiqueta"></button>
        <span class="tag-count">${count} nota${count === 1 ? '' : 's'}</span>
        <div class="tag-row-actions">
          <button type="button" class="tag-row-btn" data-act="view" title="Ver notas">${ICON.list}</button>
          <button type="button" class="tag-row-btn" data-act="assign" title="Asignar a varias notas">${ICON.checks}</button>
          <button type="button" class="tag-row-btn" data-act="rename" title="Renombrar">${ICON.pencil}</button>
          <button type="button" class="tag-row-btn danger" data-act="delete" title="Eliminar etiqueta">${ICON.trash}</button>
        </div>`;
      row.querySelector('.tag-name').textContent = t.name;
      dom.tagsList.appendChild(row);
    });
  };

  const startRename = (row, tag) => {
    const nameBtn = row.querySelector('.tag-name');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'tag-rename';
    input.maxLength = TagService.NAME_MAX;
    input.value = tag.name;
    nameBtn.replaceWith(input);
    input.focus();
    input.select();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      if (save && input.value.trim() && input.value.trim() !== tag.name) {
        try { TagService.rename(tag.id, input.value); showToast('Etiqueta renombrada'); } catch (err) { showToast(err.message, true); }
      }
      renderApp();
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  };

  const createTagFromInput = () => {
    try {
      const { tag, created } = TagService.create(dom.tagCreateInput.value);
      dom.tagCreateInput.value = '';
      updateBadgeCounts();
      renderApp();
      showToast(created ? `Etiqueta «${tag.name}» creada` : `La etiqueta «${tag.name}» ya existía`);
    } catch (err) { showToast(err.message, true); }
  };

  const deleteTag = async (tag) => {
    const ok = await UI.confirm(`Las notas que la tienen no se borran: solo pierden la etiqueta «${tag.name}».`, { title: '¿Eliminar etiqueta?', okText: 'Eliminar etiqueta', danger: true });
    if (!ok) return;
    const n = await stripTagFromNotes(tag.id);
    TagService.remove(tag.id);
    if (state.currentFilter === 'tag' && state.activeTagId === tag.id) state.currentFilter = 'tags';
    updateBadgeCounts();
    renderApp();
    showToast(n ? `Etiqueta eliminada. Se quitó de ${n} nota${n === 1 ? '' : 's'}; las notas siguen ahí.` : 'Etiqueta eliminada');
  };

  // --- Asignar una etiqueta a varias notas ---
  const openAssignModal = (tagId) => {
    const tag = TagService.get(tagId);
    if (!tag) return;
    const candidates = state.notes.filter(n => n.status !== 'trash');
    const chosen = new Set(candidates.filter(n => TagService.has(n, tagId)).map(n => n.id));
    const wrap = document.createElement('div');
    wrap.className = 'assign-modal';
    wrap.innerHTML = `
      <div class="assign-box" role="dialog" aria-modal="true">
        <div class="assign-head"><h3></h3><p>Marca las notas que tendrán esta etiqueta. Las que desmarques la pierden, pero no se borran.</p></div>
        <div class="assign-tools"><input type="text" placeholder="Buscar notas..." autocomplete="off"><button type="button" class="btn-secondary" data-r="all">Marcar visibles</button><button type="button" class="btn-secondary" data-r="none">Quitar visibles</button></div>
        <div class="assign-list"></div>
        <div class="assign-foot"><span class="assign-count"></span><button type="button" class="btn-secondary" data-r="cancel">Cancelar</button><button type="button" class="btn-primary" data-r="save">Guardar</button></div>
      </div>`;
    wrap.querySelector('h3').textContent = `Asignar «${tag.name}» a notas`;
    const search = wrap.querySelector('input');
    const listEl = wrap.querySelector('.assign-list');
    const countEl = wrap.querySelector('.assign-count');
    let visible = [];

    const close = () => { document.removeEventListener('keydown', onKey, true); wrap.remove(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); } };

    const render = () => {
      const q = search.value.trim().toLowerCase();
      visible = candidates.filter(n => !q || (n.title || '').toLowerCase().includes(q) || (!n.isLocked && (n.body || '').toLowerCase().includes(q)));
      listEl.innerHTML = '';
      visible.slice(0, 400).forEach((n) => {
        const row = document.createElement('label');
        row.className = 'assign-row';
        const snippet = n.isLocked ? '🔒 Nota protegida' : ((n.body || (n.items || []).map(i => i.text).join(', ') || '').slice(0, 70) || (n.drawing ? 'Dibujo' : n.image ? 'Imagen' : ''));
        row.innerHTML = '<input type="checkbox"><div class="assign-txt"><b></b><small></small></div>';
        row.querySelector('b').textContent = n.title || snippet || '(Nota vacía)';
        row.querySelector('small').textContent = n.title ? snippet : '';
        const cb = row.querySelector('input');
        cb.checked = chosen.has(n.id);
        cb.addEventListener('change', () => { if (cb.checked) chosen.add(n.id); else chosen.delete(n.id); countEl.textContent = `${chosen.size} marcada${chosen.size === 1 ? '' : 's'}`; });
        listEl.appendChild(row);
      });
      if (!visible.length) listEl.innerHTML = '<div class="tags-empty">No hay notas que coincidan.</div>';
      countEl.textContent = `${chosen.size} marcada${chosen.size === 1 ? '' : 's'}`;
    };

    wrap.addEventListener('click', async (e) => {
      if (e.target === wrap) { close(); return; }
      const r = e.target.closest('[data-r]');
      if (!r) return;
      if (r.dataset.r === 'cancel') close();
      else if (r.dataset.r === 'all') { visible.forEach(n => chosen.add(n.id)); render(); }
      else if (r.dataset.r === 'none') { visible.forEach(n => chosen.delete(n.id)); render(); }
      else if (r.dataset.r === 'save') {
        let changed = 0;
        let skipped = 0;
        const touched = [];
        candidates.forEach((n) => {
          const want = chosen.has(n.id);
          const have = TagService.has(n, tagId);
          if (want && !have) {
            if ((n.tags || []).length >= TagService.MAX_PER_NOTE) { skipped++; return; }
            n.tags = [...(n.tags || []), tagId];
            touched.push(n); changed++;
          } else if (!want && have) {
            n.tags = n.tags.filter(x => x !== tagId);
            touched.push(n); changed++;
          }
        });
        close();
        await persistNotes(touched);
        showToast(skipped ? `Listo. ${skipped} nota(s) ya tenían el máximo de etiquetas.` : `Etiqueta «${tag.name}» actualizada en ${changed} nota${changed === 1 ? '' : 's'}`);
      }
    });
    search.addEventListener('input', render);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(wrap);
    render();
    search.focus();
  };

  // --- Vista en lista / cuadrícula ---
  const applyViewMode = () => {
    const mode = localStorage.getItem('my_notes_view') === 'list' ? 'list' : 'grid';
    document.documentElement.dataset.view = mode;
    dom.viewToggleBtn.setAttribute('data-tooltip', mode === 'list' ? 'Ver como cuadrícula' : 'Ver como lista');
  };

  const INFO_URL = 'info.txt'; // aquí se enlazará el .txt con la información de la app

  // --- Temas de Ajustes en desplegables ---
  const solidModeSetting = () => localStorage.getItem('my_notes_solid_mode') || (ThemeManager.isLight() ? 'light' : 'dark');

  function renderThemeAccordions(currentTheme) {
    const meta = ThemeManager.getThemeMeta(currentTheme);
    const isSolid = meta.group === 'solid';
    const chip = (m) => `<i style="background: linear-gradient(135deg, ${m.bg} 50%, ${m.accent} 50%)"></i>${StorageService.sanitize(m.name)}`;
    dom.accIllustratedCurrent.innerHTML = isSolid ? '' : chip(meta);
    dom.accSolidCurrent.innerHTML = isSolid ? chip(meta) : '';
    const mode = isSolid ? meta.mode : solidModeSetting();
    dom.solidModeToggle.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    dom.solidGrid.innerHTML = '';
    ThemeManager.SOLIDS.forEach((c) => {
      const id = `s-${c.key}-${mode}`;
      const m = ThemeManager.getThemeMeta(id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `solid-item${id === currentTheme ? ' on' : ''}`;
      btn.innerHTML = `<span class="swatch swatch-two${id === currentTheme ? ' on' : ''}" style="--sw-bg:${m.bg};--sw-ac:${m.accent}"></span><span>${c.name}</span>`;
      btn.addEventListener('click', (e) => {
        ThemeManager.setTheme(id, e);
        showToast(`Color «${c.name}» ${mode === 'dark' ? 'oscuro' : 'claro'} activado`);
      });
      dom.solidGrid.appendChild(btn);
    });
    renderAccentGrid();
  }

  function renderAccentGrid() {
    const acc = ThemeManager.getAccent();
    dom.accentAll.checked = acc.all;
    const known = ThemeManager.ACCENTS.find(a => a.key === acc.key);
    dom.accAccentCurrent.innerHTML = acc.color
      ? `<i style="background:${acc.color}"></i>${known ? known.name : 'Personalizado'}${acc.all ? ' · todo' : ''}`
      : 'Color del tema';
    dom.accentGrid.innerHTML = '';
    const mk = (cls, html, attrs) => {
      const b = document.createElement(attrs.tag || 'button');
      if (!attrs.tag) b.type = 'button';
      b.className = `accent-chip ${cls}`;
      Object.entries(attrs.data || {}).forEach(([k, v]) => { b.dataset[k] = v; });
      b.innerHTML = html;
      dom.accentGrid.appendChild(b);
      return b;
    };
    ThemeManager.ACCENTS.forEach((a) => {
      const on = acc.color && acc.key === a.key;
      mk(on ? 'on' : '', `<i style="background:${a.color}"></i><span>${a.name}</span>${on ? '<em>Activo</em>' : ''}`, { data: { accent: a.key, color: a.color } });
    });
    const customOn = acc.color && !known;
    const custom = mk(`custom${customOn ? ' on' : ''}`, `<i style="background:${customOn ? acc.color : 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)'}"></i><span>Personalizado</span>${customOn ? '<em>Activo</em>' : ''}<input type="color" value="${acc.color || '#3b82f6'}" aria-label="Elegir un color propio">`, { tag: 'label', data: { accent: 'custom' } });
    custom.title = 'Elige cualquier color';
    mk(acc.color ? '' : 'on', `<i class="reset"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.4"/><polyline points="3 3 3 9 9 9"/></svg></i><span>Color del tema</span>${acc.color ? '' : '<em>Activo</em>'}`, { data: { accent: 'reset' } });
  }

  const renderSettingsView = () => {
    if (typeof refreshEntrySettingsUI === 'function') refreshEntrySettingsUI();
    if (!dom.settingsSection) return;
    const currentTheme = ThemeManager.getTheme();
    const currentBgEffect = ThemeManager.getBgEffectSetting();

    if (dom.themesGrid) {
      dom.themesGrid.innerHTML = '';
      ThemeManager.THEMES.filter(t => t.group !== 'solid').forEach((t) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `theme-option-card ${t.id === currentTheme ? 'active' : ''}`;
        card.innerHTML = `
          <div class="theme-swatches">
            <span class="theme-swatch-bg" style="background-color: ${t.bg};"></span>
            <span class="theme-swatch-accent" style="background-color: ${t.accent};"></span>
            ${t.id === currentTheme ? '<span class="theme-active-tag">Activo</span>' : ''}
          </div>
          <span class="theme-option-name">${StorageService.sanitize(t.name)}</span>
          <span class="theme-option-desc">${StorageService.sanitize(t.desc)}</span>
        `;
        card.addEventListener('click', (e) => {
          ThemeManager.setTheme(t.id, e);
          showToast(`Tema "${t.name}" activado`);
        });
        dom.themesGrid.appendChild(card);
      });
    }

    renderThemeAccordions(currentTheme);

    if (dom.bgEffectsGrid) {
      dom.bgEffectsGrid.innerHTML = '';
      ThemeManager.BG_EFFECTS.forEach((eff) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `bg-effect-pill ${eff.id === currentBgEffect ? 'active' : ''}`;
        pill.textContent = eff.name;
        pill.title = eff.desc;
        pill.addEventListener('click', () => {
          ThemeManager.setBgEffect(eff.id);
          renderSettingsView();
          showToast(`Fondo: ${eff.name}`);
        });
        dom.bgEffectsGrid.appendChild(pill);
      });
    }

    const customBg = ThemeManager.getCustomPageBackground();
    const dimVal = ThemeManager.getBgDim();
    if (dom.pageBgDimSlider) dom.pageBgDimSlider.value = dimVal;
    if (dom.pageBgDimValue) dom.pageBgDimValue.textContent = `${dimVal}%`;

    if (customBg) {
      if (dom.pageBgPreviewWrap) dom.pageBgPreviewWrap.style.display = 'flex';
      if (dom.pageBgPreviewImg) dom.pageBgPreviewImg.src = customBg;
      if (dom.btnRemovePageBg) dom.btnRemovePageBg.style.display = 'inline-flex';
    } else {
      if (dom.pageBgPreviewWrap) dom.pageBgPreviewWrap.style.display = 'none';
      if (dom.pageBgPreviewImg) dom.pageBgPreviewImg.src = '';
      if (dom.btnRemovePageBg) dom.btnRemovePageBg.style.display = 'none';
    }
  };

  const renderApp = () => {
    enterNow = Boolean(state.animateNext);
    state.animateNext = false;
    animIndex = 0;
    tagMap = new Map(TagService.list().map(t => [t.id, t]));
    if (dom.headerSettingsBtn) {
      const inSettings = state.currentFilter === 'settings';
      dom.headerSettingsBtn.classList.toggle('active', inSettings);
      dom.headerSettingsBtn.setAttribute('data-tooltip', inSettings ? 'Volver a donde estabas' : 'Ajustes, temas y exportación');
      dom.headerSettingsBtn.setAttribute('aria-label', inSettings ? 'Volver' : 'Ir a Ajustes');
    }
    if (dom.tagsSection) dom.tagsSection.style.display = 'none';
    if (dom.tagFilterBar) dom.tagFilterBar.style.display = 'none';

    if (state.currentFilter === 'tags') {
      dom.noteCreatorWrapper.style.display = 'none';
      dom.trashToolbar.style.display = 'none';
      dom.pinnedSection.style.display = 'none';
      dom.othersSection.style.display = 'none';
      dom.emptyState.style.display = 'none';
      if (dom.settingsSection) dom.settingsSection.style.display = 'none';
      dom.tagsSection.style.display = 'flex';
      renderTagsView();
      updateSelectionBar();
      return;
    }

    if (state.currentFilter === 'settings') {
      dom.noteCreatorWrapper.style.display = 'none';
      dom.trashToolbar.style.display = 'none';
      dom.pinnedSection.style.display = 'none';
      dom.othersSection.style.display = 'none';
      dom.emptyState.style.display = 'none';
      if (dom.settingsSection) dom.settingsSection.style.display = 'flex';
      renderSettingsView();
      updateSelectionBar();
      return;
    }

    if (dom.settingsSection) dom.settingsSection.style.display = 'none';

    const filtered = getFilteredNotes();

    if (state.currentFilter === 'tag') {
      const activeTag = TagService.get(state.activeTagId);
      dom.tagFilterBar.style.display = 'flex';
      dom.tagFilterName.textContent = activeTag ? activeTag.name : '(etiqueta eliminada)';
      dom.tagFilterCount.textContent = `${filtered.length} nota${filtered.length === 1 ? '' : 's'}`;
    }

    // Visibilidad del creador de notas: solo se muestra en la sección principal 'notes'
    if (state.currentFilter === 'notes') {
      dom.noteCreatorWrapper.style.display = 'block';
    } else {
      dom.noteCreatorWrapper.style.display = 'none';
    }

    // Barra de acciones de papelera
    if (state.currentFilter === 'trash') {
      dom.trashToolbar.style.display = filtered.length > 0 ? 'flex' : 'none';
    } else {
      dom.trashToolbar.style.display = 'none';
    }

    // Si no hay notas
    if (filtered.length === 0) {
      dom.pinnedSection.style.display = 'none';
      dom.othersSection.style.display = 'none';
      dom.emptyState.style.display = 'flex';
      setupEmptyStateText();
      updateSelectionBar();
      return;
    }

    dom.emptyState.style.display = 'none';

    // Separar notas fijadas de las otras (solo en la vista principal 'notes')
    const hasPinningLogic = state.currentFilter === 'notes';
    const pinnedNotes = hasPinningLogic ? filtered.filter(n => n.pinned) : [];
    const otherNotes = hasPinningLogic ? filtered.filter(n => !n.pinned) : filtered;

    // Sección de fijadas
    if (pinnedNotes.length > 0) {
      dom.pinnedSection.style.display = 'block';
      dom.pinnedCount.textContent = pinnedNotes.length;
      dom.pinnedGrid.innerHTML = '';
      pinnedNotes.forEach(note => dom.pinnedGrid.appendChild(animCard(createNoteCard(note), note)));
    } else {
      dom.pinnedSection.style.display = 'none';
    }

    // Sección de otras notas
    if (otherNotes.length > 0) {
      dom.othersSection.style.display = 'block';
      dom.othersCount.textContent = otherNotes.length;
      const sectionTitles = { notes: 'NOTAS', reminders: 'RECORDATORIOS', locked: 'PRIVADAS', archive: 'ARCHIVO', trash: 'PAPELERA' };
      dom.othersTitle.textContent = pinnedNotes.length > 0 ? 'OTRAS' : (sectionTitles[state.currentFilter] || 'NOTAS');
      dom.othersGrid.innerHTML = '';
      otherNotes.forEach(note => dom.othersGrid.appendChild(animCard(createNoteCard(note), note)));
    } else {
      dom.othersSection.style.display = 'none';
    }

    updateSelectionBar();
  };

  const setupEmptyStateText = () => {
    if (state.searchQuery) {
      dom.emptyStateTitle.textContent = 'Sin resultados';
      dom.emptyStateText.textContent = `No se encontraron notas que coincidan con "${state.searchQuery}".`;
      return;
    }

    switch (state.currentFilter) {
      case 'reminders':
        dom.emptyStateTitle.textContent = 'Sin recordatorios';
        dom.emptyStateText.textContent = 'Las notas con fecha y hora programada aparecerán aquí.';
        break;
      case 'tag':
        dom.emptyStateTitle.textContent = 'Ninguna nota con esta etiqueta';
        dom.emptyStateText.textContent = 'Usa «Asignar a más notas» o el botón de etiquetas de cualquier nota para añadirla.';
        break;
      case 'locked':
        dom.emptyStateTitle.textContent = 'Sin notas privadas';
        dom.emptyStateText.textContent = 'Selecciona una nota y toca el candado de la barra superior, o protégela con contraseña al crearla.';
        break;
      case 'archive':
        dom.emptyStateTitle.textContent = 'Archivo vacío';
        dom.emptyStateText.textContent = 'Tus notas archivadas se guardarán aquí para no estorbar en tu pantalla principal.';
        break;
      case 'trash':
        dom.emptyStateTitle.textContent = 'Papelera vacía';
        dom.emptyStateText.textContent = 'No hay notas en la papelera.';
        break;
      default:
        dom.emptyStateTitle.textContent = 'Comienza a crear notas';
        dom.emptyStateText.textContent = 'Escribe tus ideas, crea listas de tareas o adjunta fotos usando la barra superior.';
    }
  };

  /**
   * Construye el elemento DOM de una tarjeta de nota
   * Las 4 opciones se mueven a la barra de arriba y se agrega la "bollita" de selección al lado de la estrella
   * @param {Object} note 
   * @returns {HTMLElement}
   */
  const createNoteCard = (note) => {
    const isSelected = state.selectedNoteIds.has(note.id);
    const card = document.createElement('div');
    card.className = `note-card ${isSelected ? 'selected' : ''} ${note.bgImage ? 'has-custom-bg' : ''}`;
    card.dataset.id = note.id;
    if (note.bgImage) {
      card.style.backgroundImage = `url("${note.bgImage}")`;
    }

    // 1. Imagen (si existe)
    let imageHtml = '';
    if (note.image) {
      imageHtml = `
        <div class="card-image-wrap" data-action="view-image">
          <img src="${note.image}" alt="Adjunto" loading="lazy">
        </div>
      `;
    }

    if (note.drawing && note.drawing.preview) {
      imageHtml += `
        <div class="card-image-wrap card-drawing-wrap" data-action="view-drawing">
          <img src="${note.drawing.preview}" alt="Dibujo" loading="lazy">
        </div>
      `;
    }

    // 2. Checklists o Texto
    let contentHtml = '';
    if (note.type === 'checklist' && Array.isArray(note.items) && note.items.length > 0) {
      const itemsList = note.items.slice(0, 6).map((item, idx) => `
        <div class="card-check-item ${item.done ? 'done' : ''}" data-index="${idx}">
          <input type="checkbox" class="custom-checkbox card-chk" ${item.done ? 'checked' : ''} data-action="toggle-check" data-item-id="${item.id}">
          <span>${StorageService.sanitize(item.text)}</span>
        </div>
      `).join('');

      const remaining = note.items.length - 6;
      const moreHtml = remaining > 0 ? `<div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">+ ${remaining} tareas más</div>` : '';
      contentHtml = `<div class="card-checklists">${itemsList}${moreHtml}</div>`;
    } else if (note.body) {
      contentHtml = `<div class="card-body-text">${StorageService.sanitize(note.body)}</div>`;
    }

    // 3. Chip de Recordatorio
    let reminderHtml = '';
    if (note.reminder) {
      const isPast = ReminderService.isExpired(note.reminder);
      const formatted = ReminderService.formatReminderDate(note.reminder);
      reminderHtml = `
        <div class="pill-badge" style="${isPast ? 'opacity: 0.65;' : ''}" title="Recordatorio programado">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>${formatted}</span>
        </div>
      `;
    }

    // 4. Botón de fijar (Estrella)
    const pinHtml = (note.status !== 'trash') ? `
      <button class="card-pin-btn ${note.pinned ? 'pinned' : ''}" data-action="toggle-pin" title="${note.pinned ? 'Desfijar nota' : 'Fijar nota'}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="${note.pinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
      </button>
    ` : '';

    // 5. Botón de selección ("Bollita") al lado de la estrella
    const selectBubbleHtml = `
      <button class="card-select-btn ${isSelected ? 'selected' : ''}" data-action="toggle-select" title="${isSelected ? 'Deseleccionar' : 'Seleccionar nota'}">
        <span class="select-bubble">
          <svg class="select-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </span>
      </button>
    `;

    const tagsHtml = buildTagPills(note);
    const footerHtml = buildCardFooter(note);
    applyNoteTheme(card, note.noteTheme);

    // Nota protegida: nunca se dibuja su contenido real (solo un marcador difuminado)
    if (note.isLocked) {
      const lockIcon = (size) => `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>`;
      card.innerHTML = `
        <div class="card-content">
          <div class="card-header-row">
            <div class="card-title"><span class="card-title-lock-badge">${lockIcon(16)}</span>${StorageService.sanitize(note.title) || 'Nota privada'}</div>
            <div class="card-header-actions">
              ${selectBubbleHtml}
              ${pinHtml}
            </div>
          </div>
          <div class="locked-preview-wrap">
            <div class="locked-blur-content">
              <div class="card-body-text">Contenido protegido con contraseña.<br>Desbloquea la nota para verlo y editarlo.<br>Más texto de relleno difuminado.</div>
            </div>
            <div class="locked-overlay-badge">
              <span class="locked-overlay-pill">${lockIcon(14)} Protegida</span>
              <span class="locked-overlay-sub">Toca para desbloquear</span>
            </div>
          </div>
          ${reminderHtml ? `<div class="card-chips">${reminderHtml}</div>` : ''}
          ${tagsHtml}
          ${footerHtml}
        </div>
      `;
      attachCardListeners(card, note);
      return card;
    }

    // Tarjeta limpia sin botones abajo (se movieron a la barra de arriba)
    card.innerHTML = `
      ${imageHtml}
      <div class="card-content">
        <div class="card-header-row">
          <div class="card-title">${StorageService.sanitize(note.title) || (contentHtml ? '' : '(Nota vacía)')}</div>
          <div class="card-header-actions">
            ${selectBubbleHtml}
            ${pinHtml}
          </div>
        </div>
        ${contentHtml}
        ${reminderHtml ? `<div class="card-chips">${reminderHtml}</div>` : ''}
        ${tagsHtml}
        ${footerHtml}
      </div>
    `;

    attachCardListeners(card, note);
    return card;
  };

  /**
   * Conecta los eventos de clic dentro de una tarjeta
   */
  const attachCardListeners = (card, note) => {
    card.addEventListener('click', async (e) => {
      const actionBtn = e.target.closest('[data-action]');
      const action = actionBtn ? actionBtn.dataset.action : null;

      // 1. Toggle de casilla en checklist directamente en la tarjeta
      if (action === 'toggle-check') {
        e.stopPropagation();
        const itemId = actionBtn.dataset.itemId;
        if (note.items) {
          const item = note.items.find(i => i.id === itemId);
          if (item) {
            item.done = actionBtn.checked;
            await StorageService.saveNote(note);
            renderApp();
          }
        }
        return;
      }

      if (action === 'view-drawing') {
        e.stopPropagation();
        openImageViewer(note.drawing.preview);
        return;
      }

      if (action === 'open-tag') {
        e.stopPropagation();
        goToTag(actionBtn.dataset.tagId);
        return;
      }

      if (action && action.startsWith('card-')) {
        e.stopPropagation();
        handleCardAction(action, actionBtn, note);
        return;
      }

      // 2. Ver imagen a pantalla completa
      if (action === 'view-image') {
        e.stopPropagation();
        openImageViewer(note.image);
        return;
      }

      // 3. Clic en la "bollita" de selección
      if (action === 'toggle-select') {
        e.stopPropagation();
        if (state.selectedNoteIds.has(note.id)) {
          state.selectedNoteIds.delete(note.id);
        } else {
          state.selectedNoteIds.add(note.id);
        }
        renderApp();
        updateSelectionBar();
        return;
      }

      // 4. Fijar / Desfijar directo en la estrella
      if (action === 'toggle-pin') {
        e.stopPropagation();
        note.pinned = !note.pinned;
        await StorageService.saveNote(note);
        renderApp();
        showToast(note.pinned ? 'Nota fijada arriba' : 'Nota desfijada');
        return;
      }

      // 5. Clic sobre la tarjeta
      // Si estamos en modo selección múltiple, alternar la selección de esta tarjeta
      if (state.selectedNoteIds.size > 0) {
        e.stopPropagation();
        if (state.selectedNoteIds.has(note.id)) {
          state.selectedNoteIds.delete(note.id);
        } else {
          state.selectedNoteIds.add(note.id);
        }
        renderApp();
        updateSelectionBar();
        return;
      }

      // Si no hay selección activa y no está en papelera, abrir edición
      if (note.status !== 'trash') {
        if (note.isLocked) {
          requestUnlock(note, () => openEditModal(note));
        } else {
          openEditModal(note);
        }
      }
    });
  };

  // =========================================================================
  // 6. CREADOR RÁPIDO DE NOTAS (Google Keep Style)
  // =========================================================================
  const expandCreator = () => {
    if (state.creator.isExpanded) return;
    state.creator.isExpanded = true;
    dom.noteCreator.classList.add('expanded');
    setTimeout(() => {
      if (state.creator.type === 'checklist') {
        dom.creatorNewCheckInput.focus();
      } else {
        dom.creatorBody.focus();
      }
    }, 50);
  };

  const collapseCreator = () => {
    state.creator.isExpanded = false;
    dom.noteCreator.classList.remove('expanded');
    resetCreatorFields();
  };

  const resetCreatorFields = () => {
    dom.creatorTitle.value = '';
    dom.creatorBody.value = '';
    dom.creatorNewCheckInput.value = '';
    dom.creatorChecklistContainer.innerHTML = '';
    dom.creatorImagePreview.classList.remove('active');
    dom.creatorPreviewImg.src = '';
    dom.creatorReminderBadge.classList.remove('active');
    dom.creatorReminderText.textContent = '';
    dom.creatorPinBtn.classList.remove('pinned');
    dom.creatorTypeChecklistBtn.classList.remove('active');
    dom.creatorBody.style.display = 'block';
    dom.creatorChecklistContainer.parentElement.style.display = 'none';
    if (dom.creatorLockBadge) dom.creatorLockBadge.classList.remove('active');
    if (dom.creatorLockBtn) dom.creatorLockBtn.classList.remove('active');
    if (dom.creatorBgBadge) dom.creatorBgBadge.classList.remove('active');
    if (dom.creatorBgBtn) dom.creatorBgBtn.classList.remove('active');
    dom.creatorDrawingPreview.style.display = 'none';
    dom.creatorDrawingImg.src = '';
    dom.creatorTagChips.innerHTML = '';
    dom.noteCreator.removeAttribute('data-theme');

    state.creator = {
      isExpanded: false,
      pinned: false,
      type: 'text',
      items: [],
      image: null,
      bgImage: null,
      reminder: null,
      isLocked: false,
      passwordHash: null,
      passwordType: null,
      tags: [],
      noteTheme: null,
      drawing: null
    };
  };

  const saveFromCreator = async () => {
    const title = dom.creatorTitle.value.trim();
    const body = dom.creatorBody.value.trim();
    const items = state.creator.items.filter(i => i.text.trim().length > 0);

    const hasContent = title || body || items.length > 0 || state.creator.image || state.creator.bgImage || state.creator.drawing;
    if (!hasContent) {
      collapseCreator();
      return;
    }

    try {
      const newNote = await StorageService.saveNote({
        title,
        body,
        type: state.creator.type,
        items,
        image: state.creator.image,
        bgImage: state.creator.bgImage,
        pinned: state.creator.pinned,
        reminder: state.creator.reminder,
        drawing: state.creator.drawing,
        tags: state.creator.tags,
        noteTheme: state.creator.noteTheme,
        isLocked: state.creator.isLocked,
        passwordHash: state.creator.passwordHash,
        passwordType: state.creator.passwordType,
        status: 'active'
      });

      const wasLocked = newNote.isLocked;
      state.popId = newNote.id;
      state.notes.unshift(newNote);
      updateBadgeCounts();
      renderApp();
      collapseCreator();
      showToast(wasLocked ? 'Nota guardada en Privadas' : 'Nota guardada');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const addChecklistItemToCreator = () => {
    const text = dom.creatorNewCheckInput.value.trim();
    if (!text) return;

    const item = {
      id: `chk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      text,
      done: false
    };

    state.creator.items.push(item);
    renderCreatorChecklist();
    dom.creatorNewCheckInput.value = '';
    dom.creatorNewCheckInput.focus();
  };

  const renderCreatorChecklist = () => {
    dom.creatorChecklistContainer.innerHTML = '';
    state.creator.items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'checklist-item';
      row.innerHTML = `
        <input type="checkbox" class="custom-checkbox" ${item.done ? 'checked' : ''}>
        <input type="text" class="checklist-input ${item.done ? 'checked' : ''}" value="${StorageService.sanitize(item.text)}">
        <button type="button" class="checklist-remove-btn" title="Eliminar elemento">✕</button>
      `;

      const chk = row.querySelector('.custom-checkbox');
      const input = row.querySelector('.checklist-input');
      const removeBtn = row.querySelector('.checklist-remove-btn');

      chk.addEventListener('change', () => {
        item.done = chk.checked;
        input.classList.toggle('checked', item.done);
      });

      input.addEventListener('input', () => {
        item.text = input.value;
      });

      removeBtn.addEventListener('click', () => {
        state.creator.items.splice(index, 1);
        renderCreatorChecklist();
      });

      dom.creatorChecklistContainer.appendChild(row);
    });
  };

  const toggleCreatorChecklistMode = () => {
    expandCreator();
    if (state.creator.type === 'text') {
      state.creator.type = 'checklist';
      dom.creatorTypeChecklistBtn.classList.add('active');
      dom.creatorBody.style.display = 'none';
      dom.creatorChecklistContainer.parentElement.style.display = 'block';

      const bodyText = dom.creatorBody.value.trim();
      if (bodyText && state.creator.items.length === 0) {
        bodyText.split('\n').filter(l => l.trim()).forEach(line => {
          state.creator.items.push({
            id: `chk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            text: line.trim(),
            done: false
          });
        });
        renderCreatorChecklist();
      }
      dom.creatorNewCheckInput.focus();
    } else {
      state.creator.type = 'text';
      dom.creatorTypeChecklistBtn.classList.remove('active');
      dom.creatorChecklistContainer.parentElement.style.display = 'none';
      dom.creatorBody.style.display = 'block';

      if (state.creator.items.length > 0 && !dom.creatorBody.value.trim()) {
        dom.creatorBody.value = state.creator.items.map(i => `${i.done ? '[X]' : '[ ]'} ${i.text}`).join('\n');
      }
      dom.creatorBody.focus();
    }
  };

  // =========================================================================
  // 7. MODAL DE EDICIÓN
  // =========================================================================
  const openEditModal = (note) => {
    state.editingNote = JSON.parse(JSON.stringify(note));
    dom.editTitle.value = state.editingNote.title || '';
    dom.editBody.value = state.editingNote.body || '';

    if (state.editingNote.image) {
      dom.editImagePreview.classList.add('active');
      dom.editPreviewImg.src = state.editingNote.image;
    } else {
      dom.editImagePreview.classList.remove('active');
      dom.editPreviewImg.src = '';
    }

    if (state.editingNote.reminder) {
      dom.editReminderBadge.classList.add('active');
      dom.editReminderText.textContent = ReminderService.formatReminderDate(state.editingNote.reminder);
    } else {
      dom.editReminderBadge.classList.remove('active');
      dom.editReminderText.textContent = '';
    }

    dom.editPinBtn.classList.toggle('pinned', Boolean(state.editingNote.pinned));
    if (dom.editLockBtn) dom.editLockBtn.classList.toggle('active', Boolean(state.editingNote.isLocked));
    if (dom.editBgBadge) dom.editBgBadge.classList.toggle('active', Boolean(state.editingNote.bgImage));
    if (dom.editBgBtn) dom.editBgBtn.classList.toggle('active', Boolean(state.editingNote.bgImage));

    if (state.editingNote.type === 'checklist') {
      dom.editToggleTypeBtn.classList.add('active');
      dom.editBody.style.display = 'none';
      dom.editChecklistContainer.parentElement.style.display = 'block';
      renderEditChecklist();
    } else {
      dom.editToggleTypeBtn.classList.remove('active');
      dom.editChecklistContainer.parentElement.style.display = 'none';
      dom.editBody.style.display = 'block';
    }

    dom.editModal.classList.add('open');
    state.editSnapshot = snapshotOf(state.editingNote);
    resetFind();
    refreshEditExtras();
  };

  const closeEditModal = () => {
    dom.editModal.classList.remove('open');
    state.editingNote = null;
  };

  // =========================================================================
  // 7B. GUARDADO AUTOMÁTICO, ENTRADA RÁPIDA, COMPARTIR Y BÚSQUEDA EN LA NOTA
  // =========================================================================
  const normalizedItems = (items) => (items || [])
    .filter(i => (i.text || '').trim().length > 0)
    .map(i => ({ t: i.text.trim(), d: Boolean(i.done) }));

  // Huella de lo que se puede editar: sirve para saber si hubo cambios al cerrar
  const snapshotOf = (n) => JSON.stringify([
    (n.title || '').trim(),
    n.type === 'checklist' ? '' : (n.body || '').trim(),
    n.type === 'checklist' ? normalizedItems(n.items) : [],
    n.type, n.image || null, n.bgImage || null, n.reminder || null,
    Boolean(n.pinned), Boolean(n.isLocked), n.passwordHash || null,
    n.noteTheme || null, (n.tags || []).slice().sort(),
    n.drawing ? [(n.drawing.strokes || []).length, (n.drawing.preview || '').length, n.drawing.grid] : null
  ]);

  const currentEditSnapshot = () => snapshotOf({
    ...state.editingNote,
    title: dom.editTitle.value,
    body: dom.editBody.value
  });

  const commitEdit = async ({ toastMsg = null } = {}) => {
    const note = state.editingNote;
    if (!note) return false;

    note.title = dom.editTitle.value.trim();
    note.body = dom.editBody.value.trim();
    if (note.type === 'checklist') {
      note.items = (note.items || []).filter(i => i.text.trim().length > 0);
    }

    try {
      const updated = await StorageService.saveNote(note);
      const index = state.notes.findIndex(n => n.id === updated.id);
      if (index !== -1) state.notes[index] = updated;
      updateBadgeCounts();
      renderApp();
      if (state.editingNote && state.editingNote.id === updated.id) {
        state.editSnapshot = snapshotOf(state.editingNote);
      }
      if (toastMsg) showToast(toastMsg);
      return true;
    } catch (err) {
      showToast(err.message, true);
      return false;
    }
  };

  const saveEditModal = async () => {
    if (!state.editingNote) return;
    if (await commitEdit({ toastMsg: 'Nota actualizada' })) closeEditModal();
  };

  // Cerrar la nota (✕, clic fuera o Escape) guarda los cambios sin pedir nada
  const requestCloseEdit = async () => {
    if (state.closingEdit) return;
    closeFindBar();
    if (!state.editingNote) {
      dom.editModal.classList.remove('open');
      return;
    }
    state.closingEdit = true;
    try {
      if (currentEditSnapshot() !== state.editSnapshot) {
        const note = state.editingNote;
        const isEmpty = !dom.editTitle.value.trim()
          && !dom.editBody.value.trim()
          && !(note.items || []).some(i => (i.text || '').trim())
          && !note.image;
        if (isEmpty) {
          showToast('La nota quedó vacía: se conservó la versión anterior', true);
        } else {
          await commitEdit({ toastMsg: 'Cambios guardados automáticamente' });
        }
      }
    } finally {
      closeEditModal();
      state.closingEdit = false;
    }
  };

  // --- Entrada rápida (fecha y hora) ---
  const pulseButton = (btn) => {
    btn.classList.remove('pulse');
    void btn.offsetWidth;
    btn.classList.add('pulse');
  };

  const insertEntryInto = (btn, field) => {
    NoteTools.insertAtCursor(field, NoteTools.formatEntry());
    pulseButton(btn);
  };

  const refreshEntrySettingsUI = () => {
    const cfg = NoteTools.getEntrySettings();
    const label = (NoteTools.ENTRY_MODES.find(m => m.id === cfg.mode) || {}).name || '';
    if (dom.entryModeGrid) {
      dom.entryModeGrid.querySelectorAll('.bg-effect-pill').forEach(b => b.classList.toggle('active', b.dataset.mode === cfg.mode));
    }
    if (dom.entryHour24) dom.entryHour24.checked = cfg.hour24;
    if (dom.entryPreview) dom.entryPreview.textContent = NoteTools.formatEntry(cfg);
    [dom.editEntryBtn, dom.creatorEntryBtn].forEach(btn => {
      if (btn) btn.setAttribute('data-tooltip', `Insertar entrada: ${label.toLowerCase()}`);
    });
  };

  // --- Compartir ---
  const reportShareResult = (result) => {
    if (result === 'shared') showToast('Nota compartida');
    else if (result === 'downloaded') {
      showToast(window.isSecureContext
        ? 'Este navegador no puede abrir el menú de compartir: se descargó el .txt'
        : 'Para compartir directo abre la app desde https (por ejemplo GitHub Pages). Se descargó el .txt');
    }
  };

  const shareCurrentEdit = async () => {
    const base = state.editingNote;
    if (!base) return;
    const note = {
      ...base,
      title: dom.editTitle.value.trim(),
      body: dom.editBody.value.trim(),
      items: base.type === 'checklist' ? (base.items || []).filter(i => (i.text || '').trim()) : base.items
    };
    if (!note.title && !note.body && !(note.items || []).length) {
      showToast('No hay nada que compartir todavía', true);
      return;
    }
    reportShareResult(await NoteTools.shareNotes([note]));
  };

  const shareSelectedNotes = async () => {
    const all = state.notes.filter(n => state.selectedNoteIds.has(n.id));
    const shareable = all.filter(n => !n.isLocked);
    if (all.length === 0) return;
    if (shareable.length === 0) {
      showToast('Las notas protegidas no se comparten. Quítales la contraseña primero.', true);
      return;
    }
    if (shareable.length < all.length) {
      showToast(`Se omitieron ${all.length - shareable.length} nota(s) protegida(s)`, true);
    }
    reportShareResult(await NoteTools.shareNotes(shareable));
  };

  // --- Buscar dentro de la nota ---
  const findState = { ranges: [], rows: [], index: -1, overlay: null };

  const ensureFindOverlay = () => {
    if (findState.overlay) return findState.overlay;
    const ov = document.createElement('div');
    ov.className = 'find-overlay';
    ov.setAttribute('aria-hidden', 'true');
    const parent = dom.editBody.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    parent.appendChild(ov);
    findState.overlay = ov;
    return ov;
  };

  const syncFindOverlay = () => {
    const ov = findState.overlay;
    if (!ov) return;
    const ta = dom.editBody;
    const visible = ta.style.display !== 'none' && ta.offsetParent !== null;
    ov.style.display = visible ? 'block' : 'none';
    if (!visible) return;
    const cs = getComputedStyle(ta);
    ov.style.top = `${ta.offsetTop}px`;
    ov.style.left = `${ta.offsetLeft}px`;
    ov.style.width = `${ta.offsetWidth}px`;
    ov.style.height = `${ta.offsetHeight}px`;
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'wordSpacing', 'lineHeight', 'textIndent', 'tabSize',
      'paddingTop', 'paddingLeft', 'paddingBottom', 'borderTopWidth', 'borderLeftWidth', 'borderBottomWidth', 'borderRightWidth', 'boxSizing']
      .forEach(k => { ov.style[k] = cs[k]; });
    ov.style.borderStyle = 'solid';
    ov.style.borderColor = 'transparent';
    const scrollbar = ta.offsetWidth - ta.clientWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    ov.style.paddingRight = `${parseFloat(cs.paddingRight) + Math.max(0, scrollbar)}px`;
    ov.scrollTop = ta.scrollTop;
  };

  const updateFindCount = () => {
    const n = dom.editFindInput.value.trim() ? (state.editingNote && state.editingNote.type === 'checklist' ? findState.rows.length : findState.ranges.length) : 0;
    dom.editFindCount.classList.toggle('none', n === 0 && Boolean(dom.editFindInput.value.trim()));
    dom.editFindCount.textContent = !dom.editFindInput.value.trim() ? '' : (n === 0 ? 'Sin resultados' : `${findState.index + 1}/${n}`);
  };

  const paintFind = () => {
    const isList = state.editingNote && state.editingNote.type === 'checklist';
    if (isList) {
      dom.editChecklistContainer.querySelectorAll('.checklist-item').forEach(r => r.classList.remove('find-hit', 'find-current'));
      findState.rows.forEach((r, i) => {
        r.classList.add('find-hit');
        r.classList.toggle('find-current', i === findState.index);
      });
      const cur = findState.rows[findState.index];
      if (cur) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else {
      const ov = ensureFindOverlay();
      ov.innerHTML = NoteTools.highlightHtml(dom.editBody.value, findState.ranges, findState.index);
      syncFindOverlay();
      const cur = ov.querySelector('.find-mark.current');
      if (cur) {
        const ta = dom.editBody;
        if (ta.scrollHeight > ta.clientHeight + 1) {
          ta.scrollTop = Math.max(0, cur.offsetTop - ta.clientHeight / 2);
          ov.scrollTop = ta.scrollTop;
        } else {
          cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    }
    updateFindCount();
  };

  const runFind = (resetIndex = true) => {
    if (!state.editingNote) return;
    const query = dom.editFindInput.value;
    const isList = state.editingNote.type === 'checklist';
    findState.ranges = [];
    findState.rows = [];

    if (isList) {
      dom.editChecklistContainer.querySelectorAll('.checklist-item').forEach(r => r.classList.remove('find-hit', 'find-current'));
      if (query.trim()) {
        findState.rows = [...dom.editChecklistContainer.querySelectorAll('.checklist-item')]
          .filter(row => NoteTools.findRanges(row.querySelector('.checklist-input').value, query).length > 0);
      }
    } else if (query.trim()) {
      findState.ranges = NoteTools.findRanges(dom.editBody.value, query);
    }

    const total = isList ? findState.rows.length : findState.ranges.length;
    if (!total) findState.index = -1;
    else if (resetIndex || findState.index >= total || findState.index < 0) findState.index = 0;
    paintFind();
  };

  const stepFind = (dir) => {
    const isList = state.editingNote && state.editingNote.type === 'checklist';
    const total = isList ? findState.rows.length : findState.ranges.length;
    if (!total) return;
    findState.index = (findState.index + dir + total) % total;
    paintFind();
  };

  const openFindBar = () => {
    if (!state.editingNote) return;
    dom.editFindBar.classList.add('open');
    dom.editFindBtn.classList.add('active-find');
    ensureFindOverlay();
    dom.editFindInput.focus();
    dom.editFindInput.select();
    runFind(true);
  };

  function closeFindBar() {
    dom.editFindBar.classList.remove('open');
    dom.editFindBtn.classList.remove('active-find');
    findState.ranges = [];
    findState.rows = [];
    findState.index = -1;
    if (findState.overlay) {
      findState.overlay.innerHTML = '';
      findState.overlay.style.display = 'none';
    }
    dom.editChecklistContainer.querySelectorAll('.checklist-item').forEach(r => r.classList.remove('find-hit', 'find-current'));
  }

  function resetFind() {
    closeFindBar();
    dom.editFindInput.value = '';
    dom.editFindCount.textContent = '';
  }

  const renderEditChecklist = () => {
    dom.editChecklistContainer.innerHTML = '';
    const items = state.editingNote.items || [];

    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'checklist-item';
      row.innerHTML = `
        <input type="checkbox" class="custom-checkbox" ${item.done ? 'checked' : ''}>
        <input type="text" class="checklist-input ${item.done ? 'checked' : ''}" value="${StorageService.sanitize(item.text)}">
        <button type="button" class="checklist-remove-btn" title="Eliminar">✕</button>
      `;

      const chk = row.querySelector('.custom-checkbox');
      const input = row.querySelector('.checklist-input');
      const removeBtn = row.querySelector('.checklist-remove-btn');

      chk.addEventListener('change', () => {
        item.done = chk.checked;
        input.classList.toggle('checked', item.done);
      });

      input.addEventListener('input', () => {
        item.text = input.value;
      });

      removeBtn.addEventListener('click', () => {
        items.splice(index, 1);
        renderEditChecklist();
      });

      dom.editChecklistContainer.appendChild(row);
    });
  };

  const addChecklistItemToEdit = () => {
    const text = dom.editNewCheckInput.value.trim();
    if (!text || !state.editingNote) return;

    if (!Array.isArray(state.editingNote.items)) {
      state.editingNote.items = [];
    }

    state.editingNote.items.push({
      id: `chk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      text,
      done: false
    });

    renderEditChecklist();
    dom.editNewCheckInput.value = '';
    dom.editNewCheckInput.focus();
  };

  // =========================================================================
  // 8. MODAL DE RECORDATORIOS (Soporta individual y selección múltiple)
  // =========================================================================
  const openReminderModal = (target) => {
    state.reminderTarget = target; // 'creator' | note object | 'bulk'

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const defaultDate = `${year}-${month}-${day}`;

    let hours = now.getHours() + 1;
    if (hours > 23) hours = 9;
    const hoursStr = String(hours).padStart(2, '0');
    const defaultTime = `${hoursStr}:00`;

    let existingReminder = null;
    if (target === 'creator') {
      existingReminder = state.creator.reminder;
    } else if (target === 'bulk') {
      // Si es múltiple, revisar si la primera tiene recordatorio
      const firstSelected = state.notes.find(n => state.selectedNoteIds.has(n.id) && n.reminder);
      if (firstSelected) existingReminder = firstSelected.reminder;
    } else if (target && target.reminder) {
      existingReminder = target.reminder;
    }

    if (existingReminder) {
      const d = new Date(existingReminder);
      if (!isNaN(d.getTime())) {
        dom.reminderDateInput.value = d.toISOString().slice(0, 10);
        dom.reminderTimeInput.value = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        dom.btnRemoveReminderModal.style.display = 'inline-flex';
      }
    } else {
      dom.reminderDateInput.value = defaultDate;
      dom.reminderTimeInput.value = defaultTime;
      dom.btnRemoveReminderModal.style.display = (target === 'bulk') ? 'inline-flex' : 'none';
    }

    dom.reminderModal.classList.add('open');
  };

  const closeReminderModal = () => {
    dom.reminderModal.classList.remove('open');
    state.reminderTarget = null;
  };

  const saveReminderFromModal = async () => {
    const dateVal = dom.reminderDateInput.value;
    const timeVal = dom.reminderTimeInput.value;

    if (!dateVal || !timeVal) {
      showToast('Por favor selecciona fecha y hora completas.', true);
      return;
    }

    const scheduledDate = new Date(`${dateVal}T${timeVal}`);
    if (isNaN(scheduledDate.getTime())) {
      showToast('La fecha u hora seleccionada no es válida.', true);
      return;
    }

    ReminderService.requestPermission();
    const isoString = scheduledDate.toISOString();

    if (state.reminderTarget === 'bulk') {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      for (const note of selected) {
        note.reminder = isoString;
        note.reminderNotified = false;
        await StorageService.saveNote(note);
      }
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast(`Recordatorio asignado a ${selected.length} nota(s)`);
      closeReminderModal();
      return;
    }

    if (state.reminderTarget === 'creator') {
      state.creator.reminder = isoString;
      dom.creatorReminderBadge.classList.add('active');
      dom.creatorReminderText.textContent = ReminderService.formatReminderDate(isoString);
      showToast('Recordatorio asignado al borrador');
    } else if (state.reminderTarget && state.reminderTarget.id) {
      const note = state.reminderTarget;
      note.reminder = isoString;
      note.reminderNotified = false;
      await StorageService.saveNote(note);

      if (state.editingNote && state.editingNote.id === note.id) {
        state.editingNote.reminder = isoString;
        dom.editReminderBadge.classList.add('active');
        dom.editReminderText.textContent = ReminderService.formatReminderDate(isoString);
      }

      updateBadgeCounts();
      renderApp();
      showToast('Recordatorio programado');
    }

    closeReminderModal();
  };

  const removeReminderFromModal = async () => {
    if (state.reminderTarget === 'bulk') {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      for (const note of selected) {
        note.reminder = null;
        note.reminderNotified = false;
        await StorageService.saveNote(note);
      }
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast(`Recordatorio quitado a ${selected.length} nota(s)`);
      closeReminderModal();
      return;
    }

    if (state.reminderTarget === 'creator') {
      state.creator.reminder = null;
      dom.creatorReminderBadge.classList.remove('active');
      dom.creatorReminderText.textContent = '';
      showToast('Recordatorio quitado');
    } else if (state.reminderTarget && state.reminderTarget.id) {
      const note = state.reminderTarget;
      note.reminder = null;
      note.reminderNotified = false;
      await StorageService.saveNote(note);

      if (state.editingNote && state.editingNote.id === note.id) {
        state.editingNote.reminder = null;
        dom.editReminderBadge.classList.remove('active');
        dom.editReminderText.textContent = '';
      }

      updateBadgeCounts();
      renderApp();
      showToast('Recordatorio eliminado');
    }

    closeReminderModal();
  };

  // =========================================================================
  // 8B. CONTRASEÑAS: PROTEGER, DESBLOQUEAR, CAMBIAR Y QUITAR
  // =========================================================================
  const PASSWORD_HINTS = {
    numeric: 'Solo dígitos del 0 al 9 (mínimo 3 caracteres).',
    alpha: 'Solo letras, sin números ni espacios (mínimo 3 caracteres).',
    mixed: 'Combinación de letras y números (mínimo 3 caracteres).'
  };

  const showFormError = (el, message) => {
    el.textContent = message;
    el.classList.remove('visible');
    void el.offsetWidth; // reinicia la animación de sacudida
    el.classList.add('visible');
  };

  const clearFormError = (el) => {
    el.textContent = '';
    el.classList.remove('visible');
  };

  const togglePasswordVisibility = (input) => {
    input.type = input.type === 'password' ? 'text' : 'password';
  };

  const applyPasswordTypeToUI = (type) => {
    state.setPass.type = type;
    dom.passwordTypeGroup.querySelectorAll('.password-type-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === type);
    });
    dom.setPasswordHint.textContent = PASSWORD_HINTS[type] || PASSWORD_HINTS.mixed;
    const mode = type === 'numeric' ? 'numeric' : 'text';
    dom.setPassInput.setAttribute('inputmode', mode);
    dom.setPassConfirmInput.setAttribute('inputmode', mode);
  };

  // --- Modal: configurar contraseña ---
  const openSetPasswordModal = (target, isChange = false) => {
    state.setPass.target = target;
    dom.setPasswordModalTitle.textContent = isChange ? 'Cambiar contraseña' : 'Proteger con contraseña';
    dom.btnSavePassword.textContent = isChange ? 'Guardar contraseña' : 'Proteger nota';
    dom.setPassInput.value = '';
    dom.setPassConfirmInput.value = '';
    dom.setPassInput.type = 'password';
    dom.setPassConfirmInput.type = 'password';
    clearFormError(dom.setPassError);
    applyPasswordTypeToUI('mixed');
    dom.setPasswordModal.classList.add('open');
    setTimeout(() => dom.setPassInput.focus(), 60);
  };

  const closeSetPasswordModal = () => {
    dom.setPasswordModal.classList.remove('open');
    dom.setPassInput.value = '';
    dom.setPassConfirmInput.value = '';
    state.setPass.target = null;
  };

  const savePasswordFromModal = async () => {
    const target = state.setPass.target;
    if (!target) return;

    const type = state.setPass.type;
    const password = dom.setPassInput.value;
    const confirmation = dom.setPassConfirmInput.value;

    const check = SecurityService.validatePasswordSetup(password, confirmation, type);
    if (!check.valid) {
      showFormError(dom.setPassError, check.error);
      return;
    }

    let hash;
    try {
      hash = await SecurityService.hashPassword(password);
    } catch (err) {
      showFormError(dom.setPassError, 'No se pudo procesar la contraseña. Inténtalo de nuevo.');
      return;
    }

    try {
      if (target === 'creator') {
        state.creator.isLocked = true;
        state.creator.passwordHash = hash;
        state.creator.passwordType = type;
        dom.creatorLockBadge.classList.add('active');
        dom.creatorLockBtn.classList.add('active');
        expandCreator();
        showToast('Contraseña lista: la nota irá a Privadas al guardarla');
      } else if (target === 'edit') {
        if (!state.editingNote) return;
        state.editingNote.isLocked = true;
        state.editingNote.passwordHash = hash;
        state.editingNote.passwordType = type;
        dom.editLockBtn.classList.add('active');
        showToast('Contraseña lista: se aplicará al guardar los cambios');
      } else if (target === 'bulk') {
        const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
        for (const note of selected) {
          note.isLocked = true;
          note.passwordHash = hash;
          note.passwordType = type;
          await StorageService.saveNote(note);
        }
        state.selectedNoteIds.clear();
        updateBadgeCounts();
        renderApp();
        updateSelectionBar();
        showToast(`${selected.length} nota(s) protegida(s) en Privadas`);
      } else if (target && target.id) {
        const note = target;
        note.isLocked = true;
        note.passwordHash = hash;
        note.passwordType = type;
        await StorageService.saveNote(note);
        state.selectedNoteIds.clear();
        updateBadgeCounts();
        renderApp();
        updateSelectionBar();
        showToast('Contraseña actualizada');
      }
      closeSetPasswordModal();
    } catch (err) {
      showFormError(dom.setPassError, err.message || 'No se pudo guardar la contraseña.');
    }
  };

  // --- Modal: desbloquear ---
  const requestUnlock = (note, onSuccess, options = {}) => {
    state.unlock.note = note;
    state.unlock.onSuccess = onSuccess;
    dom.unlockModalTitle.textContent = options.title || 'Nota protegida';
    dom.unlockModalSubtitle.textContent = options.subtitle || 'Ingresa la contraseña para ver y editar el contenido de esta nota.';
    dom.unlockTypeHint.textContent = `Tipo de contraseña: ${SecurityService.getTypeLabel(note.passwordType)}`;
    dom.unlockPassInput.value = '';
    dom.unlockPassInput.type = 'password';
    dom.unlockPassInput.setAttribute('inputmode', note.passwordType === 'numeric' ? 'numeric' : 'text');
    clearFormError(dom.unlockPassError);
    dom.unlockModal.classList.add('open');
    setTimeout(() => dom.unlockPassInput.focus(), 60);
  };

  const closeUnlockModal = () => {
    dom.unlockModal.classList.remove('open');
    dom.unlockPassInput.value = '';
    state.unlock = { note: null, onSuccess: null };
  };

  const confirmUnlock = async () => {
    const { note, onSuccess } = state.unlock;
    if (!note) return;

    const typed = dom.unlockPassInput.value;
    if (!typed) {
      showFormError(dom.unlockPassError, 'Escribe la contraseña.');
      return;
    }

    const ok = await SecurityService.verifyPassword(typed, note.passwordHash);
    if (!ok) {
      showFormError(dom.unlockPassError, 'Contraseña incorrecta. Inténtalo de nuevo.');
      dom.unlockPassInput.select();
      return;
    }

    closeUnlockModal();
    if (typeof onSuccess === 'function') onSuccess();
  };

  // --- Modal: gestionar (cambiar / quitar) ---
  const openManageLockModal = (note, fromEdit = false) => {
    state.manage = { note, fromEdit };
    dom.manageLockModal.classList.add('open');
  };

  const closeManageLockModal = () => {
    dom.manageLockModal.classList.remove('open');
    state.manage = { note: null, fromEdit: false };
  };

  const changePasswordFromManage = () => {
    const { note, fromEdit } = state.manage;
    closeManageLockModal();
    openSetPasswordModal(fromEdit ? 'edit' : note, true);
  };

  const removePasswordFromManage = async () => {
    const { note, fromEdit } = state.manage;
    closeManageLockModal();

    if (fromEdit) {
      if (!state.editingNote) return;
      state.editingNote.isLocked = false;
      state.editingNote.passwordHash = null;
      state.editingNote.passwordType = null;
      dom.editLockBtn.classList.remove('active');
      showToast('Contraseña quitada: se aplicará al guardar los cambios');
      return;
    }

    if (!note) return;
    try {
      note.isLocked = false;
      note.passwordHash = null;
      note.passwordType = null;
      await StorageService.saveNote(note);
      state.selectedNoteIds.clear();
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast('Contraseña quitada: la nota volvió a Notas');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // --- Botón de candado de la barra superior (selección múltiple) ---
  const handleTopLockClick = () => {
    const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
    if (selected.length === 0) return;

    const lockedOnes = selected.filter(n => n.isLocked);

    if (lockedOnes.length === 0) {
      openSetPasswordModal('bulk');
      return;
    }

    if (selected.length === 1) {
      const note = selected[0];
      requestUnlock(note, () => openManageLockModal(note), {
        title: 'Confirma tu contraseña',
        subtitle: 'Para cambiar o quitar la contraseña primero debes ingresar la actual.'
      });
      return;
    }

    showToast('Selecciona solo notas sin contraseña, o una sola nota protegida para gestionarla.', true);
  };

  // =========================================================================
  // 9. VISOR DE IMÁGENES A PANTALLA COMPLETA
  // =========================================================================
  const openImageViewer = (src) => {
    if (!src) return;
    dom.imageViewerImg.src = src;
    dom.imageViewerModal.classList.add('open');
  };

  const closeImageViewer = () => {
    dom.imageViewerModal.classList.remove('open');
    dom.imageViewerImg.src = '';
  };

  // =========================================================================
  // 10. CONFIGURACIÓN DE EVENT LISTENERS GLOBALES
  // =========================================================================
  const initEventListeners = () => {
    // Repinta los ajustes cuando el tema YA se aplicó (evita el resaltado un clic atrasado)
    window.addEventListener('themeChanged', () => {
      if (state.currentFilter === 'settings') renderSettingsView();
      else renderApp(); // los temas por nota "de color" dependen de si el tema global es claro u oscuro
      if (state.editingNote) applyNoteTheme(dom.editModalBox, state.editingNote.noteTheme);
      applyNoteTheme(dom.noteCreator, state.creator.noteTheme);
    });

    // --- v1.1: sincronizar, menú de información y acento ---
    dom.syncBtn.addEventListener('click', () => {
      dom.syncBtn.classList.remove('spinning');
      void dom.syncBtn.offsetWidth;
      dom.syncBtn.classList.add('spinning');
      setTimeout(() => dom.syncBtn.classList.remove('spinning'), 1100);
      showToast('Sincronización disponible pronto: se activará cuando conectes tu cuenta de Google');
    });

    dom.headerAppsBtn.addEventListener('click', () => {
      UI.menu(dom.headerAppsBtn, [
        { label: 'Ajustes y temas', icon: svgIcon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'), onClick: () => { if (state.currentFilter !== 'settings') state.prevView = currentView(); showView({ filter: 'settings' }); } },
        { label: 'Copia de seguridad (.json)', icon: svgIcon('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'), onClick: () => document.getElementById('btnExportJson').click() },
        { label: 'Exportar todo (.txt)', icon: svgIcon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'), onClick: () => document.getElementById('btnExportAllTxt').click() },
        { separator: true },
        { label: 'Información de MY NOTES', icon: svgIcon('<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="7.8" r="0.6" fill="currentColor"/>'), onClick: () => window.open(INFO_URL, '_blank', 'noopener') }
      ]);
    });

    // Color de acento
    dom.accentGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-accent]');
      if (!chip) return;
      if (chip.dataset.accent === 'reset') ThemeManager.setAccent(null);
      else if (chip.dataset.accent !== 'custom') ThemeManager.setAccent({ key: chip.dataset.accent, color: chip.dataset.color });
    });
    dom.accentGrid.addEventListener('input', (e) => {
      if (e.target.matches('input[type="color"]')) ThemeManager.setAccent({ key: 'custom', color: e.target.value });
    });
    dom.accentAll.addEventListener('change', () => ThemeManager.setAccent({ all: dom.accentAll.checked }));
    window.addEventListener('accentChanged', () => {
      if (state.currentFilter === 'settings') renderSettingsView();
      else renderApp();
    });

    // --- v1.0: vista, etiquetas, dibujo, tema por nota ---
    applyViewMode();
    dom.viewToggleBtn.addEventListener('click', () => {
      localStorage.setItem('my_notes_view', document.documentElement.dataset.view === 'list' ? 'grid' : 'list');
      applyViewMode();
      state.animateNext = true;
      renderApp();
    });

    document.querySelectorAll('.accordion-head').forEach((head) => {
      head.addEventListener('click', () => {
        const acc = head.parentElement;
        const open = !acc.classList.contains('open');
        acc.classList.toggle('open', open);
        head.setAttribute('aria-expanded', String(open));
      });
    });
    dom.solidModeToggle.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mode]');
      if (!b) return;
      localStorage.setItem('my_notes_solid_mode', b.dataset.mode);
      const meta = ThemeManager.getThemeMeta(ThemeManager.getTheme());
      if (meta.group === 'solid') ThemeManager.setTheme(`s-${meta.key}-${b.dataset.mode}`, e);
      else renderSettingsView();
    });

    dom.tagCreateBtn.addEventListener('click', createTagFromInput);
    dom.tagCreateInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); createTagFromInput(); } });
    dom.tagSearchInput.addEventListener('input', renderTagsView);
    dom.tagsList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const row = e.target.closest('.tag-row');
      if (!btn || !row) return;
      const tag = TagService.get(row.dataset.id);
      if (!tag) return;
      const act = btn.dataset.act;
      if (act === 'view') goToTag(tag.id);
      else if (act === 'assign') openAssignModal(tag.id);
      else if (act === 'rename') startRename(row, tag);
      else if (act === 'delete') deleteTag(tag);
    });
    dom.tagFilterBack.addEventListener('click', goToTagsHome);
    dom.tagFilterAssign.addEventListener('click', () => openAssignModal(state.activeTagId));
    dom.btnTopTag.addEventListener('click', () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length) openTagPicker(dom.btnTopTag, selected, () => persistNotes(selected));
    });

    // Creador: dibujo, etiquetas y tema
    const openCreatorDrawing = () => openDrawingFor(state.creator.drawing, (d) => {
      state.creator.drawing = d;
      refreshCreatorExtras();
      expandCreator();
    });
    dom.creatorQuickDrawBtn.addEventListener('click', (e) => { e.stopPropagation(); expandCreator(); openCreatorDrawing(); });
    dom.creatorDrawBtn.addEventListener('click', openCreatorDrawing);
    dom.creatorDrawingEdit.addEventListener('click', openCreatorDrawing);
    dom.creatorDrawingRemove.addEventListener('click', () => { state.creator.drawing = null; refreshCreatorExtras(); });
    dom.creatorTagBtn.addEventListener('click', () => openTagPicker(dom.creatorTagBtn, [state.creator], () => renderChips(dom.creatorTagChips, state.creator)));
    dom.creatorThemeBtn.addEventListener('click', () => openNoteThemePicker(dom.creatorThemeBtn, state.creator.noteTheme, (v) => { state.creator.noteTheme = v; applyNoteTheme(dom.noteCreator, v); }));

    // Editor: dibujo, etiquetas, tema y menú ⋮
    const openEditDrawing = () => {
      if (!state.editingNote) return;
      openDrawingFor(state.editingNote.drawing, (d) => { state.editingNote.drawing = d; refreshEditExtras(); });
    };
    dom.editDrawingEdit.addEventListener('click', openEditDrawing);
    dom.editDrawingRemove.addEventListener('click', () => { if (state.editingNote) { state.editingNote.drawing = null; refreshEditExtras(); } });
    dom.editTagBtn.addEventListener('click', () => {
      if (state.editingNote) openTagPicker(dom.editTagBtn, [state.editingNote], () => renderChips(dom.editTagChips, state.editingNote));
    });
    dom.editThemeBtn.addEventListener('click', () => {
      if (state.editingNote) openNoteThemePicker(dom.editThemeBtn, state.editingNote.noteTheme, (v) => { state.editingNote.noteTheme = v; applyNoteTheme(dom.editModalBox, v); });
    });
    dom.editMoreBtn.addEventListener('click', () => {
      const note = state.editingNote;
      if (!note) return;
      UI.menu(dom.editMoreBtn, [
        { label: 'Agregar etiqueta', icon: ICON.tag, onClick: () => openTagPicker(dom.editMoreBtn, [note], () => renderChips(dom.editTagChips, note)) },
        { label: note.drawing ? 'Editar dibujo' : 'Agregar dibujo', icon: ICON.draw, onClick: openEditDrawing },
        { label: 'Hacer una copia', icon: ICON.copy, onClick: () => duplicateNote({ ...note, title: dom.editTitle.value.trim(), body: dom.editBody.value.trim() }) },
        { separator: true },
        { label: 'Borrar la nota', icon: ICON.trash, danger: true, onClick: async () => {
          note.status = 'trash';
          if (await commitEdit({ toastMsg: 'Nota enviada a la papelera' })) closeEditModal();
          else note.status = 'active';
        } }
      ]);
    });

    // A. Acceso directo a Ajustes desde el header
    if (dom.headerSettingsBtn) {
      dom.headerSettingsBtn.addEventListener('click', () => {
        if (state.currentFilter === 'settings') {
          showView(state.prevView || { filter: 'notes' });
        } else {
          state.prevView = currentView();
          showView({ filter: 'settings' });
        }
      });
    }

    // A2. Controles del Apartado de Ajustes (Temas y Fondo Independiente)
    if (dom.btnNextTheme) {
      dom.btnNextTheme.addEventListener('click', (e) => {
        const current = ThemeManager.getTheme();
        const pool = ThemeManager.THEMES.filter(t => t.group !== 'solid');
        const idx = pool.findIndex(t => t.id === current);
        const next = pool[(idx + 1) % pool.length];
        ThemeManager.setTheme(next.id, e);
        showToast(`Tema "${next.name}" activado`);
      });
    }

    if (dom.btnUploadPageBg && dom.pageBgFileInput) {
      dom.btnUploadPageBg.addEventListener('click', () => dom.pageBgFileInput.click());
      dom.pageBgFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const base64 = await readFileAsDataURL(file);
          await StorageService.setSetting('page_bg_image', base64);
          ThemeManager.setCustomPageBackground(base64);
          renderSettingsView();
          showToast('Imagen de fondo aplicada a la página');
        } catch (err) {
          showToast(err.message, true);
        } finally {
          dom.pageBgFileInput.value = '';
        }
      });
    }

    if (dom.btnRemovePageBg) {
      dom.btnRemovePageBg.addEventListener('click', async () => {
        await StorageService.setSetting('page_bg_image', null);
        ThemeManager.setCustomPageBackground(null);
        renderSettingsView();
        showToast('Imagen de fondo eliminada');
      });
    }

    if (dom.pageBgDimSlider) {
      dom.pageBgDimSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        ThemeManager.setBgDim(val);
        if (dom.pageBgDimValue) dom.pageBgDimValue.textContent = `${val}%`;
      });
    }

    // A3. Fondo de pantalla específico por nota (Creador y Edición)
    if (dom.creatorBgBtn && dom.creatorBgInput) {
      dom.creatorBgBtn.addEventListener('click', () => dom.creatorBgInput.click());
      dom.creatorBgInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const base64 = await readFileAsDataURL(file);
          state.creator.bgImage = base64;
          if (dom.creatorBgBadge) dom.creatorBgBadge.classList.add('active');
          dom.creatorBgBtn.classList.add('active');
          showToast('Fondo asignado al borrador');
        } catch (err) {
          showToast(err.message, true);
        } finally {
          dom.creatorBgInput.value = '';
        }
      });
    }

    if (dom.creatorRemoveBgBtn) {
      dom.creatorRemoveBgBtn.addEventListener('click', () => {
        state.creator.bgImage = null;
        if (dom.creatorBgBadge) dom.creatorBgBadge.classList.remove('active');
        if (dom.creatorBgBtn) dom.creatorBgBtn.classList.remove('active');
      });
    }

    if (dom.editBgBtn && dom.editBgInput) {
      dom.editBgBtn.addEventListener('click', () => dom.editBgInput.click());
      dom.editBgInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file || !state.editingNote) return;
        try {
          const base64 = await readFileAsDataURL(file);
          state.editingNote.bgImage = base64;
          if (dom.editBgBadge) dom.editBgBadge.classList.add('active');
          dom.editBgBtn.classList.add('active');
          showToast('Fondo de nota actualizado');
        } catch (err) {
          showToast(err.message, true);
        } finally {
          dom.editBgInput.value = '';
        }
      });
    }

    if (dom.editRemoveBgBtn) {
      dom.editRemoveBgBtn.addEventListener('click', () => {
        if (!state.editingNote) return;
        state.editingNote.bgImage = null;
        if (dom.editBgBadge) dom.editBgBadge.classList.remove('active');
        if (dom.editBgBtn) dom.editBgBtn.classList.remove('active');
      });
    }

    // B. Menú hamburguesa (Sidebar en móvil y colapsar en PC)
    dom.menuToggleBtn.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        state.mobileSidebarOpen = !state.mobileSidebarOpen;
        dom.appSidebar.classList.toggle('mobile-open', state.mobileSidebarOpen);
        dom.sidebarBackdrop.classList.toggle('active', state.mobileSidebarOpen);
      } else {
        state.sidebarCollapsed = !state.sidebarCollapsed;
        dom.appSidebar.classList.toggle('collapsed', state.sidebarCollapsed);
      }
    });

    dom.sidebarBackdrop.addEventListener('click', () => {
      state.mobileSidebarOpen = false;
      dom.appSidebar.classList.remove('mobile-open');
      dom.sidebarBackdrop.classList.remove('active');
    });

    // C. Navegación por pestañas del Sidebar
    dom.navItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.dataset.nav;
        if (!target) return;
        if (target === 'settings' && state.currentFilter !== 'settings') state.prevView = currentView();

        dom.navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        state.currentFilter = target;
        state.animateNext = true;

        // Limpiar selección al cambiar de pestaña
        state.selectedNoteIds.clear();
        updateSelectionBar();

        if (window.innerWidth <= 768) {
          state.mobileSidebarOpen = false;
          dom.appSidebar.classList.remove('mobile-open');
          dom.sidebarBackdrop.classList.remove('active');
        }

        renderApp();
      });
    });

    // D. Búsqueda en tiempo real
    dom.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      dom.searchClearBtn.classList.toggle('visible', Boolean(state.searchQuery));
      renderApp();
    });

    dom.searchClearBtn.addEventListener('click', () => {
      dom.searchInput.value = '';
      state.searchQuery = '';
      dom.searchClearBtn.classList.remove('visible');
      renderApp();
      dom.searchInput.focus();
    });

    // E. Eventos de la Barra Superior de Selección (Las 4 opciones movidas arriba)
    // 1. Deseleccionar todo
    dom.btnDeselectAll.addEventListener('click', () => {
      state.selectedNoteIds.clear();
      renderApp();
      updateSelectionBar();
    });

    // 2. Seleccionar todas las notas visibles
    dom.btnSelectAll.addEventListener('click', () => {
      const visibleNotes = getFilteredNotes();
      if (state.selectedNoteIds.size === visibleNotes.length) {
        state.selectedNoteIds.clear();
      } else {
        visibleNotes.forEach(n => state.selectedNoteIds.add(n.id));
      }
      renderApp();
      updateSelectionBar();
    });

    // 3. Fijar / Desfijar seleccionadas
    dom.btnTopPin.addEventListener('click', async () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length === 0) return;

      const allPinned = selected.every(n => n.pinned);
      const targetPin = !allPinned;

      for (const note of selected) {
        note.pinned = targetPin;
        await StorageService.saveNote(note);
      }

      renderApp();
      updateSelectionBar();
      showToast(targetPin ? `${selected.length} nota(s) fijada(s)` : `${selected.length} nota(s) desfijada(s)`);
    });

    // 3B. Contraseña / Proteger seleccionadas
    dom.btnTopLock.addEventListener('click', handleTopLockClick);

    // 4. Recordatorio para seleccionadas
    dom.btnTopReminder.addEventListener('click', () => {
      if (state.selectedNoteIds.size === 0) return;
      openReminderModal('bulk');
    });

    // 5. Exportar seleccionadas a .txt
    // --- Herramientas de nota ---
    dom.creatorEntryBtn.addEventListener('click', () => {
      insertEntryInto(dom.creatorEntryBtn, state.creator.type === 'checklist' ? dom.creatorNewCheckInput : dom.creatorBody);
    });
    dom.editEntryBtn.addEventListener('click', () => {
      if (!state.editingNote) return;
      insertEntryInto(dom.editEntryBtn, state.editingNote.type === 'checklist' ? dom.editNewCheckInput : dom.editBody);
    });
    dom.editShareBtn.addEventListener('click', shareCurrentEdit);
    dom.btnTopShare.addEventListener('click', shareSelectedNotes);

    dom.editFindBtn.addEventListener('click', () => {
      if (dom.editFindBar.classList.contains('open')) { closeFindBar(); dom.editBody.focus(); } else openFindBar();
    });
    dom.editFindClose.addEventListener('click', () => { closeFindBar(); });
    dom.editFindNext.addEventListener('click', () => stepFind(1));
    dom.editFindPrev.addEventListener('click', () => stepFind(-1));
    dom.editFindInput.addEventListener('input', () => runFind(true));
    dom.editFindInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); stepFind(e.shiftKey ? -1 : 1); }
    });
    dom.editBody.addEventListener('input', () => { if (dom.editFindBar.classList.contains('open')) runFind(false); });
    dom.editBody.addEventListener('scroll', () => { if (findState.overlay) findState.overlay.scrollTop = dom.editBody.scrollTop; });
    window.addEventListener('resize', syncFindOverlay);
    if ('ResizeObserver' in window) new ResizeObserver(syncFindOverlay).observe(dom.editBody);
    dom.editToggleTypeBtn.addEventListener('click', () => {
      if (dom.editFindBar.classList.contains('open')) setTimeout(() => runFind(true), 0);
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && dom.editModal.classList.contains('open')) {
        e.preventDefault();
        openFindBar();
      }
    });

    // Ajustes del botón de entrada
    dom.entryModeGrid.addEventListener('click', (e) => {
      const pill = e.target.closest('.bg-effect-pill');
      if (!pill) return;
      NoteTools.setEntrySettings({ mode: pill.dataset.mode });
      refreshEntrySettingsUI();
    });
    dom.entryHour24.addEventListener('change', () => {
      NoteTools.setEntrySettings({ hour24: dom.entryHour24.checked });
      refreshEntrySettingsUI();
    });
    refreshEntrySettingsUI();
    setInterval(() => { if (state.currentFilter === 'settings') refreshEntrySettingsUI(); }, 15000);

    // Red de seguridad: si la pestaña se oculta con una nota abierta y cambios sin guardar, se guardan
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && dom.editModal.classList.contains('open') && state.editingNote
          && !state.closingEdit && currentEditSnapshot() !== state.editSnapshot) {
        commitEdit();
      }
    });

    dom.btnTopExportTxt.addEventListener('click', () => {
      const allSelected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      const selected = allSelected.filter(n => !n.isLocked);
      if (allSelected.length === 0) return;
      if (selected.length === 0) {
        showToast('Las notas protegidas no se exportan a .txt. Quítales la contraseña primero.', true);
        return;
      }
      if (selected.length < allSelected.length) {
        showToast(`Se omitieron ${allSelected.length - selected.length} nota(s) protegida(s)`, true);
      }
      try {
        ExportService.exportSelectedNotesTxt(selected);
        showToast(`${selected.length} nota(s) exportada(s) como .txt`);
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // 6. Archivar seleccionadas
    dom.btnTopArchive.addEventListener('click', async () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length === 0) return;

      const isArchiveView = state.currentFilter === 'archive';
      const targetStatus = isArchiveView ? 'active' : 'archived';

      for (const note of selected) {
        note.status = targetStatus;
        await StorageService.saveNote(note);
      }

      state.selectedNoteIds.clear();
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast(isArchiveView ? `${selected.length} nota(s) desarchivada(s)` : `${selected.length} nota(s) archivada(s)`);
    });

    // 7. Enviar seleccionadas a la papelera
    dom.btnTopTrash.addEventListener('click', async () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length === 0) return;

      for (const note of selected) {
        note.status = 'trash';
        note.pinned = false;
        await StorageService.saveNote(note);
      }

      state.selectedNoteIds.clear();
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast(`${selected.length} nota(s) enviada(s) a la papelera`);
    });

    // 8. Restaurar seleccionadas (en vista papelera)
    dom.btnTopRestore.addEventListener('click', async () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length === 0) return;

      for (const note of selected) {
        note.status = 'active';
        await StorageService.saveNote(note);
      }

      state.selectedNoteIds.clear();
      updateBadgeCounts();
      renderApp();
      updateSelectionBar();
      showToast(`${selected.length} nota(s) restaurada(s)`);
    });

    // 9. Eliminar para siempre seleccionadas (en vista papelera)
    dom.btnTopDeleteForever.addEventListener('click', async () => {
      const selected = state.notes.filter(n => state.selectedNoteIds.has(n.id));
      if (selected.length === 0) return;

      if (confirm(`¿Deseas eliminar definitivamente ${selected.length} nota(s)? Esta acción no se puede deshacer.`)) {
        for (const note of selected) {
          await StorageService.deleteNotePermanently(note.id);
          state.notes = state.notes.filter(n => n.id !== note.id);
        }
        state.selectedNoteIds.clear();
        updateBadgeCounts();
        renderApp();
        updateSelectionBar();
        showToast(`${selected.length} nota(s) eliminada(s) definitivamente`, true);
      }
    });

    // F. Creador de notas - Eventos
    dom.creatorCollapsed.addEventListener('click', expandCreator);
    dom.creatorCloseBtn.addEventListener('click', collapseCreator);
    dom.creatorSaveBtn.addEventListener('click', saveFromCreator);

    dom.creatorPinBtn.addEventListener('click', () => {
      state.creator.pinned = !state.creator.pinned;
      dom.creatorPinBtn.classList.toggle('pinned', state.creator.pinned);
    });

    dom.creatorTypeChecklistBtn.addEventListener('click', toggleCreatorChecklistMode);
    dom.creatorAddCheckBtn.addEventListener('click', addChecklistItemToCreator);
    dom.creatorNewCheckInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addChecklistItemToCreator();
      }
    });

    dom.creatorImageBtn.addEventListener('click', () => {
      expandCreator();
      dom.creatorImageInput.click();
    });

    dom.creatorImageInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const base64 = await processImageFile(file);
        state.creator.image = base64;
        dom.creatorPreviewImg.src = base64;
        dom.creatorImagePreview.classList.add('active');
        showToast('Foto adjuntada al borrador');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        dom.creatorImageInput.value = '';
      }
    });

    dom.creatorRemoveImgBtn.addEventListener('click', () => {
      state.creator.image = null;
      dom.creatorImagePreview.classList.remove('active');
      dom.creatorPreviewImg.src = '';
    });

    dom.creatorReminderBtn.addEventListener('click', () => {
      expandCreator();
      openReminderModal('creator');
    });

    dom.creatorLockBtn.addEventListener('click', () => {
      expandCreator();
      openSetPasswordModal('creator', state.creator.isLocked);
    });

    dom.creatorRemoveLockBtn.addEventListener('click', () => {
      state.creator.isLocked = false;
      state.creator.passwordHash = null;
      state.creator.passwordType = null;
      dom.creatorLockBadge.classList.remove('active');
      dom.creatorLockBtn.classList.remove('active');
    });

    dom.creatorRemoveReminderBtn.addEventListener('click', () => {
      state.creator.reminder = null;
      dom.creatorReminderBadge.classList.remove('active');
      dom.creatorReminderText.textContent = '';
    });

    document.addEventListener('click', (e) => {
      if (state.creator.isExpanded) {
        const isClickInside = dom.noteCreatorWrapper.contains(e.target) || 
                              dom.reminderModal.contains(e.target) ||
                              dom.setPasswordModal.contains(e.target) ||
                              dom.unlockModal.contains(e.target) ||
                              dom.manageLockModal.contains(e.target) ||
                              dom.imageViewerModal.contains(e.target) ||
                              (e.target.closest && e.target.closest('.ui-popover, .draw-overlay, .assign-modal, .ui-confirm-backdrop'));
        if (!isClickInside) {
          saveFromCreator();
        }
      }
    });

    // G. Modal de edición - Eventos
    dom.editModalCloseBtn.addEventListener('click', requestCloseEdit);
    dom.editSaveBtn.addEventListener('click', saveEditModal);

    dom.editPinBtn.addEventListener('click', () => {
      if (!state.editingNote) return;
      state.editingNote.pinned = !state.editingNote.pinned;
      dom.editPinBtn.classList.toggle('pinned', state.editingNote.pinned);
    });

    dom.editAddCheckBtn.addEventListener('click', addChecklistItemToEdit);
    dom.editNewCheckInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addChecklistItemToEdit();
      }
    });

    dom.editToggleTypeBtn.addEventListener('click', () => {
      if (!state.editingNote) return;
      if (state.editingNote.type === 'checklist') {
        state.editingNote.type = 'text';
        dom.editToggleTypeBtn.classList.remove('active');
        dom.editChecklistContainer.parentElement.style.display = 'none';
        dom.editBody.style.display = 'block';
      } else {
        state.editingNote.type = 'checklist';
        dom.editToggleTypeBtn.classList.add('active');
        dom.editBody.style.display = 'none';
        dom.editChecklistContainer.parentElement.style.display = 'block';
        renderEditChecklist();
      }
    });

    dom.editImageBtn.addEventListener('click', () => dom.editImageInput.click());
    dom.editImageInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file || !state.editingNote) return;
      try {
        const base64 = await processImageFile(file);
        state.editingNote.image = base64;
        dom.editPreviewImg.src = base64;
        dom.editImagePreview.classList.add('active');
        showToast('Foto actualizada');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        dom.editImageInput.value = '';
      }
    });

    dom.editRemoveImgBtn.addEventListener('click', () => {
      if (!state.editingNote) return;
      state.editingNote.image = null;
      dom.editImagePreview.classList.remove('active');
      dom.editPreviewImg.src = '';
    });

    dom.editReminderBtn.addEventListener('click', () => {
      if (state.editingNote) openReminderModal(state.editingNote);
    });

    dom.editLockBtn.addEventListener('click', () => {
      if (!state.editingNote) return;
      if (state.editingNote.isLocked) {
        // Ya está desbloqueada (se pidió la contraseña para abrirla)
        openManageLockModal(state.editingNote, true);
      } else {
        openSetPasswordModal('edit');
      }
    });

    dom.editRemoveReminderBtn.addEventListener('click', async () => {
      if (!state.editingNote) return;
      state.editingNote.reminder = null;
      dom.editReminderBadge.classList.remove('active');
      dom.editReminderText.textContent = '';
    });

    // Cerrar modales o deseleccionar con tecla Escape
    [dom.editModal, dom.reminderModal, dom.imageViewerModal].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target !== modal) return;
        if (modal === dom.editModal) requestCloseEdit(); // guarda los cambios automáticamente
        else modal.classList.remove('open');
      });
    });

    // Modales de contraseña: cerrar al hacer clic en el fondo
    dom.setPasswordModal.addEventListener('click', (e) => { if (e.target === dom.setPasswordModal) closeSetPasswordModal(); });
    dom.unlockModal.addEventListener('click', (e) => { if (e.target === dom.unlockModal) closeUnlockModal(); });
    dom.manageLockModal.addEventListener('click', (e) => { if (e.target === dom.manageLockModal) closeManageLockModal(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // Los modales de contraseña tienen prioridad
        if (dom.setPasswordModal.classList.contains('open')) { closeSetPasswordModal(); return; }
        if (dom.unlockModal.classList.contains('open')) { closeUnlockModal(); return; }
        if (dom.manageLockModal.classList.contains('open')) { closeManageLockModal(); return; }
        if (state.selectedNoteIds.size > 0) {
          state.selectedNoteIds.clear();
          renderApp();
          updateSelectionBar();
          return;
        }
        if (dom.imageViewerModal.classList.contains('open')) { dom.imageViewerModal.classList.remove('open'); return; }
        if (dom.reminderModal.classList.contains('open')) { dom.reminderModal.classList.remove('open'); return; }
        if (dom.editFindBar.classList.contains('open')) { closeFindBar(); dom.editBody.focus(); return; }
        if (dom.editModal.classList.contains('open')) requestCloseEdit();
      }
    });

    // H. Modal Recordatorio - Guardar / Cerrar / Quitar
    dom.reminderModalCloseBtn.addEventListener('click', closeReminderModal);
    dom.btnSaveReminder.addEventListener('click', saveReminderFromModal);
    dom.btnRemoveReminderModal.addEventListener('click', removeReminderFromModal);

    // I. Visor de Imagen - Cerrar
    dom.imageViewerCloseBtn.addEventListener('click', closeImageViewer);

    // I2. Modales de contraseña
    dom.passwordTypeGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.password-type-btn');
      if (!btn) return;
      applyPasswordTypeToUI(btn.dataset.type);
      clearFormError(dom.setPassError);
    });
    dom.toggleSetPassBtn.addEventListener('click', () => togglePasswordVisibility(dom.setPassInput));
    dom.toggleSetPassConfirmBtn.addEventListener('click', () => togglePasswordVisibility(dom.setPassConfirmInput));
    dom.setPasswordCloseBtn.addEventListener('click', closeSetPasswordModal);
    dom.setPasswordCancelBtn.addEventListener('click', closeSetPasswordModal);
    dom.btnSavePassword.addEventListener('click', savePasswordFromModal);
    [dom.setPassInput, dom.setPassConfirmInput].forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          savePasswordFromModal();
        }
      });
      input.addEventListener('input', () => clearFormError(dom.setPassError));
    });

    dom.toggleUnlockPassBtn.addEventListener('click', () => togglePasswordVisibility(dom.unlockPassInput));
    dom.unlockCloseBtn.addEventListener('click', closeUnlockModal);
    dom.unlockCancelBtn.addEventListener('click', closeUnlockModal);
    dom.btnConfirmUnlock.addEventListener('click', confirmUnlock);
    dom.unlockPassInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        confirmUnlock();
      }
    });
    dom.unlockPassInput.addEventListener('input', () => clearFormError(dom.unlockPassError));

    dom.manageLockCloseBtn.addEventListener('click', closeManageLockModal);
    dom.btnChangePasswordOption.addEventListener('click', changePasswordFromManage);
    dom.btnRemovePasswordOption.addEventListener('click', removePasswordFromManage);

    // J. Acciones de Exportación y Respaldo
    dom.btnExportAllTxt.addEventListener('click', () => {
      const activeNotes = state.notes.filter(n => n.status !== 'trash' && !n.isLocked);
      if (activeNotes.length === 0) {
        showToast('No tienes notas sin contraseña para exportar.', true);
        return;
      }
      ExportService.exportAllNotesTxt(activeNotes);
      showToast('Descargando archivo .txt con todas las notas');
    });

    dom.btnExportJson.addEventListener('click', () => {
      if (state.notes.length === 0) {
        showToast('No hay notas que respaldar.', true);
        return;
      }
      ExportService.exportBackupJson(state.notes, TagService.all());
      showToast('Respaldo .json descargado');
    });

    dom.btnImportJson.addEventListener('click', () => {
      dom.fileInputImport.click();
    });

    dom.fileInputImport.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const importedList = await ExportService.parseBackupJson(file);
        TagService.importAll(importedList.tags);
        const count = await StorageService.importNotesBatch(importedList);
        await loadNotes();
        showToast(`Se importaron ${count} notas correctamente`);
      } catch (err) {
        showToast(err.message, true);
      } finally {
        dom.fileInputImport.value = '';
      }
    });

    // K. Vaciar Papelera
    dom.btnClearTrash.addEventListener('click', async () => {
      if (confirm('¿Estás seguro de vaciar toda la papelera? Esta acción no se puede deshacer.')) {
        const count = await StorageService.clearTrash();
        await loadNotes();
        showToast(`Se eliminaron ${count} notas definitivamente`, true);
      }
    });

    // L. Pegar imágenes directo desde portapapeles (Ctrl + V)
    document.addEventListener('paste', async (e) => {
      const items = (e.clipboardData || e.originalEvent.clipboardData).items;
      for (const item of items) {
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) {
            try {
              const base64 = await processImageFile(file);
              if (dom.editModal.classList.contains('open') && state.editingNote) {
                state.editingNote.image = base64;
                dom.editPreviewImg.src = base64;
                dom.editImagePreview.classList.add('active');
                showToast('Foto pegada en la nota');
              } else {
                expandCreator();
                state.creator.image = base64;
                dom.creatorPreviewImg.src = base64;
                dom.creatorImagePreview.classList.add('active');
                showToast('Foto pegada en el borrador');
              }
            } catch (err) {
              showToast(err.message, true);
            }
          }
          break;
        }
      }
    });

    // M. Alerta de Recordatorio
    window.addEventListener('reminderTriggered', (e) => {
      const note = e.detail.note;
      showToast(`⏰ Recordatorio: ${note.title || 'Nota pendiente'}`);
      renderApp();
    });
  };

  // =========================================================================
  // 11. ARRANQUE DEL SISTEMA
  // =========================================================================
  const bootstrap = async () => {
    initEventListeners();
    try {
      const savedPageBg = await StorageService.getSetting('page_bg_image');
      if (savedPageBg) {
        ThemeManager.setCustomPageBackground(savedPageBg);
      }
    } catch (err) {
      console.warn('No se pudo cargar el fondo personalizado:', err);
    }
    await loadNotes();
    ReminderService.startScheduler();
  };

  bootstrap();
});
