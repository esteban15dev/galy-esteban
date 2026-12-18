# Una Galaxia de Amor — Galy & Esteban 🌌❤️

Sitio web estático de cumpleaños para **Galy** (20 de enero de 2027), creado por **Esteban**.

## Cómo probarlo ahora mismo
1. Abre `index.html` directamente en tu navegador (o usa un servidor local como Live Server).
2. En la pantalla del contador regresivo verás un botón discreto abajo: **"Vista previa (Esteban)"** para probar toda la experiencia antes del 20 de enero de 2027.

## Cómo agregar tus fotos, videos y música reales
1. **Música:** Coloca tu canción en `assets/musica/cancion.mp3` (mientras no exista, sonará una melodía suave generada automáticamente).
2. **Fotos:** Guarda tus fotos en `assets/fotos/` y actualiza el arreglo `GALLERY_ITEMS` en `js/data.js` con la ruta `assets/fotos/nombre.jpg`.
3. **Video especial:** Guarda tu video en `assets/videos/` y actualiza `SPECIAL_VIDEO.src` en `js/data.js` (ej. `"assets/videos/mensaje.mp4"`).
4. **Carta, 101 Razones, 101 Promesas y Cupones:** Todos los textos están en `js/data.js` para que los edites libremente.

## Funciones incluidas
- **Contador regresivo** al 20 de enero de 2027 + modo vista previa.
- **Caja de regalo animada** con explosión de partículas.
- **Carta interactiva** con sobre ("Para: Galy / De: Esteban") y opción para volver a verla desde el menú.
- **Menú Galaxia 3D (Three.js)** con corazón de partículas, vórtice cósmico, frases orbitando y planetas/tarjetas interactivas.
- **Razón y Promesa del Día** aleatorias por día dentro de la galaxia.
- **Alerta de Cupón Semanal** ("Canjea esto por...") con registro de cupones canjeados.
- **Galería Polaroid + Video especial**, **101 Razones** y **101 Promesas** con buscador.
