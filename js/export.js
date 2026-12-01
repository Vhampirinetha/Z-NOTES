/**
 * SERVICIO DE EXPORTACIÓN Y RESPALDO (export.js)
 * Estándar: Guía Técnica de Ingeniería de Software v1.0.0
 * - Exportación de nota individual a formato .txt
 * - Exportación masiva de todas las notas a un archivo .txt consolidado
 * - Respaldo y restauración integral en formato .json
 */

const ExportService = (() => {
  /**
   * Dispara la descarga de un archivo de texto o blob en el navegador
   * @param {string} content 
   * @param {string} filename 
   * @param {string} mimeType 
   */
  const downloadFile = (content, filename, mimeType = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  /**
   * Limpia un nombre de archivo para evitar caracteres inválidos
   * @param {string} name 
   * @returns {string}
   */
  const cleanFilename = (name) => {
    return (name || 'nota')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 30);
  };

  /**
   * Formatea una nota en formato texto (.txt) legible
   * @param {Object} note 
   * @returns {string}
   */
  const formatNoteAsText = (note) => {
    const dateStr = new Date(note.createdAt || Date.now()).toLocaleString();
    const divider = '='.repeat(50);
    const subDivider = '-'.repeat(50);

    let lines = [
      divider,
      `TÍTULO: ${note.title || '(Sin título)'}`,
      `FECHA DE CREACIÓN: ${dateStr}`,
      `ESTADO: ${note.status ? note.status.toUpperCase() : 'ACTIVA'}${note.pinned ? ' [FIJADA]' : ''}`
    ];

    if (note.reminder) {
      lines.push(`RECORDATORIO: ${new Date(note.reminder).toLocaleString()}`);
    }

    if (note.image) {
      lines.push(`IMAGEN ADJUNTA: Sí (Almacenada en la aplicación)`);
    }

    lines.push(subDivider);
    lines.push('CONTENIDO:');

    if (note.type === 'checklist' && Array.isArray(note.items)) {
      note.items.forEach(item => {
        const checkMark = item.done ? '[X]' : '[ ]';
        lines.push(`${checkMark} ${item.text}`);
      });
    } else {
      lines.push(note.body || '(Sin contenido de texto)');
    }

    lines.push(divider);
    lines.push('\n');

    return lines.join('\n');
  };

  /**
   * Exporta una sola nota a archivo .txt
   * @param {Object} note 
   */
  const exportSingleNoteTxt = (note) => {
    const textContent = formatNoteAsText(note);
    const safeTitle = cleanFilename(note.title || `nota_${note.id}`);
    const filename = `${safeTitle}.txt`;
    downloadFile(textContent, filename);
  };

  /**
   * Exporta las notas seleccionadas a un archivo .txt consolidado o individual
   * @param {Array} notes 
   */
  const exportSelectedNotesTxt = (notes) => {
    if (!notes || notes.length === 0) {
      throw new Error('No hay notas seleccionadas para exportar.');
    }
    if (notes.length === 1) {
      exportSingleNoteTxt(notes[0]);
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    let output = [
      '==================================================',
      '       NOTAS SELECCIONADAS EXPORTADAS (.TXT)      ',
      `       Generado el: ${new Date().toLocaleString()} `,
      `       Total de notas seleccionadas: ${notes.length} `,
      '==================================================\n\n'
    ];

    notes.forEach((note, index) => {
      output.push(`[NOTA ${index + 1} DE ${notes.length}]`);
      output.push(formatNoteAsText(note));
    });

    downloadFile(output.join('\n'), `notas_seleccionadas_${today}.txt`);
  };

  /**
   * Exporta todas las notas a un archivo .txt consolidado
   * @param {Array} notes 
   */
  const exportAllNotesTxt = (notes) => {
    if (!notes || notes.length === 0) {
      throw new Error('No hay notas disponibles para exportar.');
    }

    const today = new Date().toISOString().slice(0, 10);
    let output = [
      '==================================================',
      '        RESPALDO GENERAL DE NOTAS (TEXTO)         ',
      `        Generado el: ${new Date().toLocaleString()} `,
      `        Total de notas exportadas: ${notes.length} `,
      '==================================================\n\n'
    ];

    notes.forEach((note, index) => {
      output.push(`[NOTA ${index + 1} DE ${notes.length}]`);
      output.push(formatNoteAsText(note));
    });

    downloadFile(output.join('\n'), `todas_las_notas_${today}.txt`);
  };

  /**
   * Exporta todo el contenido (notas, imágenes y tareas) a archivo JSON
   * @param {Array} notes 
   */
  const exportBackupJson = (notes, tags = []) => {
    const backupData = {
      version: '1.1.0',
      exportedAt: new Date().toISOString(),
      count: notes.length,
      tags: tags,
      notes: notes
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const today = new Date().toISOString().slice(0, 10);
    downloadFile(jsonString, `respaldo_keep_notes_${today}.json`, 'application/json');
  };

  /**
   * Lee e interpreta un archivo de respaldo JSON seleccionado por el usuario
   * @param {File} file 
   * @returns {Promise<Array>}
   */
  const parseBackupJson = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No se seleccionó ningún archivo.'));

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (Array.isArray(parsed.notes)) {
            const list = parsed.notes;
            list.tags = Array.isArray(parsed.tags) ? parsed.tags : [];
            resolve(list);
          } else if (Array.isArray(parsed)) {
            resolve(parsed);
          } else {
            reject(new Error('El formato del archivo JSON de respaldo no es válido.'));
          }
        } catch (err) {
          reject(new Error('No se pudo procesar el archivo JSON: ' + err.message));
        }
      };
      reader.onerror = () => reject(new Error('Error al leer el archivo.'));
      reader.readAsText(file);
    });
  };

  return {
    formatNoteAsText,
    cleanFilename,
    downloadFile,
    exportSingleNoteTxt,
    exportSelectedNotesTxt,
    exportAllNotesTxt,
    exportBackupJson,
    parseBackupJson
  };
})();
