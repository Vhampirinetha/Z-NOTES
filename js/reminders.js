/**
 * SERVICIO DE RECORDATORIOS Y NOTIFICACIONES (reminders.js)
 * Estándar: Guía Técnica de Ingeniería de Software v1.0.0
 * - Gestión de permisos de Notification API.
 * - Sonido sintetizado offline mediante Web Audio API (cero dependencias de archivos de audio).
 * - Verificación periódica y disparador de alertas visuales y sonoras.
 */

const ReminderService = (() => {
  let timerInterval = null;
  let audioCtx = null;

  /**
   * Genera un tono de notificación suave mediante Web Audio API
   */
  const playNotificationChime = () => {
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;

      // Primer tono (agudo y limpio)
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      gain1.gain.setValueAtTime(0.15, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Segundo tono armónico
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880.00, now + 0.12); // A5
      gain2.gain.setValueAtTime(0.15, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.5);
    } catch (err) {
      console.warn('Audio contextual no disponible:', err);
    }
  };

  /**
   * Solicita permisos de notificación al navegador
   * @returns {Promise<boolean>}
   */
  const requestPermission = async () => {
    if (!('Notification' in window)) {
      return false;
    }
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  /**
   * Formatea una fecha ISO para mostrarla de forma legible
   * @param {string} isoString 
   * @returns {string} Ej: "Hoy, 14:30" o "25 Nov, 09:00"
   */
  const formatReminderDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';

    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();

    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    if (isToday) return `Hoy, ${timeStr}`;
    if (isTomorrow) return `Mañana, ${timeStr}`;

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${date.getDate()} ${months[date.getMonth()]}, ${timeStr}`;
  };

  /**
   * Verifica si un recordatorio ya venció
   * @param {string} isoString 
   * @returns {boolean}
   */
  const isExpired = (isoString) => {
    if (!isoString) return false;
    const time = new Date(isoString).getTime();
    return !isNaN(time) && time < Date.now();
  };

  /**
   * Dispara una alerta de recordatorio (notificación del sistema, sonido y evento de UI)
   * @param {Object} note 
   */
  const triggerReminder = (note) => {
    playNotificationChime();

    // Notificación nativa del sistema (oculta el texto si la nota está bloqueada con contraseña)
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notifTitle = note.isLocked
          ? (note.title ? `🔒 ${note.title}` : '🔒 Nota privada')
          : (note.title || 'Recordatorio de Nota');
        const notifBody = note.isLocked
          ? 'Tienes un recordatorio en una nota protegida con contraseña.'
          : (note.body || (note.items && note.items.length ? `${note.items.length} tareas pendientes` : 'Tienes un recordatorio pendiente'));

        const notif = new Notification(notifTitle, {
          body: notifBody,
          icon: note.isLocked ? undefined : (note.image || undefined),
          silent: false
        });
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
      } catch (e) {
        console.warn('Error al lanzar notificación nativa:', e);
      }
    }

    // Evento personalizado para que la app muestre un Toast en pantalla
    window.dispatchEvent(new CustomEvent('reminderTriggered', {
      detail: { note }
    }));
  };

  /**
   * Revisa todas las notas activas para verificar si su recordatorio se ha cumplido
   */
  const checkReminders = async () => {
    try {
      const notes = await StorageService.getAllNotes();
      const now = Date.now();

      for (const note of notes) {
        if (note.status === 'active' && note.reminder && !note.reminderNotified) {
          const reminderTime = new Date(note.reminder).getTime();
          if (!isNaN(reminderTime) && reminderTime <= now) {
            triggerReminder(note);
            note.reminderNotified = true;
            await StorageService.saveNote(note);
          }
        }
      }
    } catch (err) {
      console.error('Error al verificar recordatorios:', err);
    }
  };

  /**
   * Inicia el bucle de verificación de recordatorios
   */
  const startScheduler = () => {
    if (timerInterval) clearInterval(timerInterval);
    checkReminders(); // Ejecución inmediata al cargar
    timerInterval = setInterval(checkReminders, 20000); // Revisión cada 20 segundos
  };

  return {
    requestPermission,
    formatReminderDate,
    isExpired,
    playNotificationChime,
    checkReminders,
    startScheduler
  };
})();
