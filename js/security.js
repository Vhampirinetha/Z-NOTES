/**
 * SERVICIO DE SEGURIDAD Y CONTRASEÑAS (security.js)
 * Estándar: Guía Técnica de Ingeniería de Software v1.0.0
 * - Hash SHA-256 compatible tanto en HTTPS (GitHub Pages) como en file:// local.
 * - Validación de tipos de contraseña: solo números, solo letras o mixta.
 * - Validación estricta de confirmación en el registro.
 */

const SecurityService = (() => {
  /**
   * Implementación pura en JS de SHA-256 para garantizar compatibilidad offline (file://)
   * @param {string} ascii
   * @returns {string} Hash hexadecimal de 64 caracteres
   */
  const sha256Fallback = (ascii) => {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';

    const words = [];
    const utf8 = unescape(encodeURIComponent(ascii));
    const asciiBitLength = utf8.length * 8;

    let hash = (sha256Fallback.h = sha256Fallback.h || []);
    const k = (sha256Fallback.k = sha256Fallback.k || []);
    let primeCounter = k.length;

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    let padded = utf8 + '\x80';
    while ((padded.length % 64) - 56) padded += '\x00';
    for (let i = 0; i < padded.length; i++) {
      const j = padded.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    const hashCopy = hash.slice(0, 8);

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hashCopy.slice(0);

      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];

        const a = hashCopy[0];
        const e = hashCopy[4];
        const temp1 =
          hashCopy[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hashCopy[5]) ^ (~e & hashCopy[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hashCopy[1]) ^ (a & hashCopy[2]) ^ (hashCopy[1] & hashCopy[2]));

        hashCopy.unshift((temp1 + temp2) | 0);
        hashCopy[4] = (hashCopy[4] + temp1) | 0;
        hashCopy.pop();
      }

      for (let i = 0; i < 8; i++) {
        hashCopy[i] = (hashCopy[i] + oldHash[i]) | 0;
      }
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hashCopy[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  };

  /**
   * Genera un hash SHA-256 de la contraseña
   * @param {string} password
   * @returns {Promise<string>}
   */
  const hashPassword = async (password) => {
    const clean = String(password || '');
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      try {
        const msgBuffer = new TextEncoder().encode(clean);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        return sha256Fallback(clean);
      }
    }
    return sha256Fallback(clean);
  };

  /**
   * Verifica si la contraseña ingresada coincide con el hash guardado
   * @param {string} password
   * @param {string} storedHash
   * @returns {Promise<boolean>}
   */
  const verifyPassword = async (password, storedHash) => {
    if (!password || !storedHash) return false;
    const computed = await hashPassword(password);
    return computed === storedHash;
  };

  /**
   * Valida formato y confirmación de contraseña al configurarla por primera vez o cambiarla
   * @param {string} password
   * @param {string} confirmPassword
   * @param {'numeric'|'alpha'|'mixed'} type
   * @returns {{ valid: boolean, error?: string }}
   */
  const validatePasswordSetup = (password, confirmPassword, type = 'mixed') => {
    if (!password || password.length === 0) {
      return { valid: false, error: 'Ingresa una contraseña.' };
    }

    if (password.length < 3) {
      return { valid: false, error: 'La contraseña debe tener al menos 3 caracteres.' };
    }

    if (type === 'numeric') {
      if (!/^\d+$/.test(password)) {
        return { valid: false, error: 'En modo Solo Números únicamente se permiten dígitos (0-9).' };
      }
    } else if (type === 'alpha') {
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]+$/.test(password)) {
        return { valid: false, error: 'En modo Solo Letras únicamente se permiten letras (sin números ni espacios).' };
      }
    } else if (type === 'mixed') {
      const hasLetter = /[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]/.test(password);
      const hasNumber = /\d/.test(password);
      if (!hasLetter || !hasNumber) {
        return { valid: false, error: 'En modo Mixta debes combinar letras y números (ej: Nota2026).' };
      }
      if (/\s/.test(password)) {
        return { valid: false, error: 'La contraseña no debe contener espacios.' };
      }
    }

    if (!confirmPassword || confirmPassword.length === 0) {
      return { valid: false, error: 'Por favor confirma tu contraseña en el segundo campo.' };
    }

    if (password !== confirmPassword) {
      return { valid: false, error: 'Las contraseñas no coinciden. Verifica que ambas sean iguales.' };
    }

    return { valid: true };
  };

  /**
   * Etiqueta legible del tipo de contraseña
   * @param {'numeric'|'alpha'|'mixed'} type
   * @returns {string}
   */
  const getTypeLabel = (type) => {
    switch (type) {
      case 'numeric': return 'Solo números';
      case 'alpha': return 'Solo letras';
      default: return 'Mixta (letras y números)';
    }
  };

  return {
    hashPassword,
    verifyPassword,
    validatePasswordSetup,
    getTypeLabel
  };
})();
