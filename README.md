# Keep Notes Web (Estilo Google Keep)

> Aplicación web moderna de notas inspirada en Google Keep, construida con arquitectura desacoplada, diseño responsivo, temas Día/Noche OLED y persistencia local sin dependencias.

---

## 🚀 Características Principales

1. **Gestión Completa de Notas (CRUD):**
   - Creación rápida con expandible estilo Google Keep.
   - Soporte para notas de texto y listas de verificación (*Checklists* / tareas con casillas tachables).
   - Adjuntar fotos locales o pegar directo desde el portapapeles (`Ctrl + V`).
   - Visor de fotos ampliado a pantalla completa.

2. **Selección Múltiple y Acciones en la Barra Superior:**
   - **Botón de selección circular ("Bollita")** al lado de la estrella (pin) de cada tarjeta.
   - Permite seleccionar una o varias notas simultáneamente.
   - **Las 4 opciones de acción se trasladan a la barra superior** (*Contextual Action Bar*):
     - 📌 **Fijar / Desfijar** notas seleccionadas.
     - ⏰ **Recordatorio** programable por fecha y hora para las notas seleccionadas.
     - 📥 **Exportar .txt** individual o consolidado de las notas seleccionadas.
     - 📦 **Archivar / Desarchivar** notas seleccionadas.
     - 🗑️ **Enviar a papelera** o eliminar definitivamente.
   - Botón para deseleccionar todo (`✕` o tecla `Escape`) y botón para seleccionar todas las notas visibles de un clic.

3. **Sistema Visual Día / Noche OLED con Animaciones Fluidas:**
   - **Modo Día:** Blanco puro (`#FFFFFF`) con acentos vibrantes en **Verde Neón** (`#00E676`). Sin degradados.
   - **Modo Noche:** Negro absoluto OLED (`#000000`) con acentos y bordes en **Morado Neón** (`#A855F7`). Sin degradados.
   - **Animaciones al alternar tema:** Efecto de onda circular expansiva (*Circular Reveal*) desde el botón de sol/luna y animación elástica en el icono.

4. **Diseño 100% Responsivo:**
   - **PC / Escritorio:** Mosaico dinámico (*Masonry Grid*) fluido en 3 o 4 columnas.
   - **Tablet:** Mosaico en 2 columnas con barra lateral compacta.
   - **Móvil:** Columna única con menú deslizante (*Drawer*) y botones táctiles adaptados.

5. **Notas Privadas con Contraseña:**
   - Candado en el creador, en el editor y en la barra superior de selección.
   - Tipos de contraseña: solo números, solo letras o mezcla, con confirmación.
   - Las notas protegidas viven en el apartado **Privadas** y su contenido no se muestra hasta desbloquearlas.
   - Cambiar o quitar la contraseña exige ingresar primero la actual. Las notas protegidas no se exportan a `.txt`.

6. **Persistencia y Exportación Local:**
   - Base de datos en el navegador con **IndexedDB** (sin límite de 5MB, almacenamiento de fotos en alta resolución).
   - Exportación de notas individuales o múltiples a formato `.txt`.
   - Copia de seguridad completa en formato `.json` con importación para transferir notas entre dispositivos.
   - Notificaciones y alertas sonoras nativas offline mediante Web Audio API.

---

## 📁 Estructura del Proyecto

Cumpliendo con la **Guía Estándar para el Desarrollo de Software Básico v1.0.0 (Sebastián Vásquez Aguirre)**, la arquitectura separa estrictamente la capa de presentación de la capa de datos y lógica:

```
keep-notes-web/
│
├── index.html              # Estructura semántica, header y modales
│
├── css/
│   ├── variables.css       # Paleta de colores día/noche, fuentes y medidas
│   ├── base.css            # Reseteo, transiciones de tema y efectos globales
│   ├── components.css      # Tarjetas, creador de notas, modales y barra de selección
│   └── responsive.css      # Adaptaciones para móviles y tablets
│
├── js/
│   ├── storage.js          # Capa de datos: IndexedDB asíncrono y saneamiento XSS
│   ├── security.js         # Contraseñas de notas: hash SHA-256 y validación por tipo
│   ├── theme.js            # 20 temas, fondos animados en canvas y transición circular
│   ├── tags.js             # Etiquetas (hasta 1023 por nota)
│   ├── ui.js               # Menús flotantes y confirmaciones
│   ├── draw.js             # Editor de dibujo (lápiz, marcador, resaltador, borrador)
│   ├── notetools.js        # Entrada rápida (fecha/hora), compartir .txt y búsqueda dentro de la nota
│   ├── decor.js            # Ilustraciones SVG por tema (ramas, pagoda, montañas, ciudad...)
│   ├── reminders.js        # Verificador de alertas, sonido offline y Web Notifications
│   ├── export.js           # Generador de archivos .txt y backups JSON
│   └── app.js              # Controlador principal y manejo de selección múltiple
│
└── README.md               # Documentación y guía de despliegue
```

---

## 🛠️ Cómo Probar Localmente

1. Abre la carpeta del proyecto:
   ```
   C:\Users\camilo\.gemini\antigravity\scratch\keep-notes-web
   ```
2. Haz doble clic en `index.html` para abrirlo directamente en tu navegador (Google Chrome, Edge, Firefox, Brave, etc.).
3. No se requiere `npm install`, `node` ni configuraciones complejas; todo funciona directamente con tecnología web nativa.

---

## 🌐 Cómo Subirlo a GitHub y Activar GitHub Pages

1. **Crear repositorio en GitHub:**
   - Ve a [GitHub](https://github.com) y crea un nuevo repositorio público (ej: `keep-notes-web`).

2. **Subir los archivos mediante Git:**
   Abre una terminal en la carpeta del proyecto y ejecuta:
   ```bash
   git init
   git add .
   git commit -m "feat: implementacion inicial de keep notes con seleccion multiple y modo oled"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/keep-notes-web.git
   git push -u origin main
   ```

3. **Activar GitHub Pages:**
   - En tu repositorio de GitHub, ve a **Settings** > **Pages**.
   - En **Build and deployment** > **Branch**, selecciona `main` y la carpeta `/ (root)`.
   - Haz clic en **Save**.
   - En 1 o 2 minutos, GitHub te dará la URL pública para usar tu aplicación desde cualquier computadora o celular.


---

## 🎨 Novedades de la versión 0.98

- **Arreglos:** el engranaje superior ya abre Ajustes; el icono de la barra lateral colapsada queda centrado en su círculo; el cambio de tema ya se refleja al primer clic.
- **20 temas** (4 nuevos: Otoño Dorado, Aurora Boreal, Invierno Nevado y Hanami Nocturno), cada uno con ilustración de fondo propia, adornos en las tarjetas y su animación (pétalos, hojas, nieve, burbujas, brasas, aurora).
- **Animaciones de interfaz:** entrada escalonada de tarjetas, rebote en modales y avisos, efectos al pasar el mouse y en los temas de Ajustes. Respeta la preferencia del sistema de reducir movimiento.
- Las ilustraciones se pueden apagar en **Ajustes → Fondo de Pantalla Independiente**.


---

## ✍️ Novedades de la versión 0.99

- **Botón de entrada (‹):** en las opciones de cada nota inserta fecha y hora donde esté el cursor. En **Ajustes → Botón de entrada** eliges si escribe fecha y hora, solo fecha, solo hora o solo el día, y si usas reloj de 24 horas.
- **Compartir (↗):** convierte la nota en un `.txt` y abre la ventana de compartir del sistema. También está en la barra superior al seleccionar notas. Si el navegador no soporta compartir archivos (o la app se abre desde `file://`), descarga el `.txt`. Para compartir directo hay que abrir la app desde `https`, por ejemplo GitHub Pages.
- **Buscar dentro de la nota (🔍 o `Ctrl+F`):** resalta todas las coincidencias, ignora mayúsculas y tildes, y se recorren con `Enter` / `Shift+Enter`. En listas marca los elementos que coinciden.
- **Guardado automático:** al cerrar una nota (✕, clic fuera o `Escape`) los cambios se guardan solos. También se guardan si la pestaña se oculta con una nota abierta. Si dejas la nota completamente vacía se conserva la versión anterior.


---

## 🏷️ Novedades de la versión 1.0

- **Etiquetas:** de 1 a 1023 por nota. El nuevo apartado **Etiquetas** (barra izquierda) permite crear, renombrar y eliminar etiquetas, ver las notas que comparten una etiqueta y asignar una etiqueta a varias notas a la vez. Eliminar una etiqueta **no borra notas**: solo se la quita a las que la tenían. También se pueden poner desde la tarjeta, el editor, el creador y la barra de selección. Se incluyen en la copia de seguridad `.json`.
- **Vista en lista:** botón en la cabecera para alternar entre cuadrícula y lista vertical (se recuerda).
- **Dibujo:** lápiz, marcador, resaltador y borrador, con colores, tamaños, deshacer/rehacer y fondos (cuadrado, puntos, reglas, ninguno). Los dibujos se pueden volver a editar. No incluye la herramienta de selección.
- **Opciones al pasar el cursor:** debajo de cada nota aparecen tema, recordatorio, etiquetas, imagen, archivar y el menú ⋮ (agregar etiqueta, agregar dibujo, hacer una copia, enviar a la papelera).
- **Tema propio por nota:** desplegable con colores del sistema y los 20 temas; está en la tarjeta, el editor y el creador.
- **Ajustes ordenados:** los temas ahora están en desplegables. Nuevo grupo **Colores del sistema** (12 colores, claro u oscuro), sin ilustración de fondo.
- **Hora de última edición** en la esquina inferior derecha de cada nota (cambia solo cuando cambia el contenido, no al fijar, archivar o etiquetar).


---

## 🔄 Novedades de la versión 1.1

- **Íconos y tarjetas corregidos:** los tooltips ya no se recortan dentro de los modales, el ícono de dibujo cabe completo y los botones de la cabecera del editor (estrella y cerrar) tienen el mismo estilo.
- **Color de acento:** en Ajustes → Temas → *Color de acento* hay 14 colores, un selector personalizado y «Color del tema» para volver atrás. Con **Teñir todo** también cambian fondos, ilustraciones, partículas y superficies.
- **El engranaje de arriba va y vuelve:** desde cualquier vista (notas, archivo, etiquetas, una etiqueta...) lleva a Ajustes y, al tocarlo otra vez, regresa a donde estabas.
- **Botón de sincronizar** arriba a la izquierda (placeholder hasta conectar con Google).
- **Menú ⋮⋮⋮ de la derecha:** atajos y, al final, *Información de MY NOTES*, que abre `info.txt` (el archivo se reemplaza por el definitivo).
