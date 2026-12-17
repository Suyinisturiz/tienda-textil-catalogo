# Estado del Proyecto & Bitácora Multi-Equipo (Handoff)

> **Última actualización:** 2026-12-17  
> **Rama activa:** `main`  
> **Propósito:** Mantener el hilo exacto del proyecto al cambiar entre equipos (oficina, casa, laptop).

---

## 1. Cómo retomar desde otro equipo

- **Desde el chat de Antigravity (automático):** Escribe simplemente **`iniciar sesión`** al empezar a trabajar, y **`cerrar sesión`** al terminar (ejecuta las rutinas en `.agents/skills/`).
- **Desde PowerShell (manual o con script):**

```powershell
# Opción con rutina de consola:
.\scripts\iniciar-sesion.ps1 -StartServer

# O comandos directos:
git pull origin main
npx http-server -p 8080 -c-1
```

- **Catálogo local:** http://localhost:8080/
- **Panel Admin local:** http://localhost:8080/admin.html
- **Catálogo en vivo (GitHub Pages):** https://suyinisturiz.github.io/tienda-textil-catalogo/
- **Panel Admin en vivo:** https://suyinisturiz.github.io/tienda-textil-catalogo/admin.html
- **Usuarios Admin (Supabase Auth):** https://supabase.com/dashboard/project/coedkmgwbuxskconzbdp/auth/users

---

## 2. Completado recientemente (2026-12-17)

### A. Gestor en Vivo del Carrusel Hero (`admin.html`, `js/admin.js`, `js/hero-carousel.js`)
- **Sin migraciones SQL:** Configuración guardada en `catalogo-loyliz/hero/slides.json` dentro de Supabase Storage.
- **En `admin.html` / `js/admin.js`:** Nueva sección **Carrusel Principal (Portada Hero)** con vista previa en vivo, subida de fotos con compresión automática a WebP, edición de etiqueta/título/subtítulo, reordenamiento (`↑`/`↓`), activar/ocultar, añadir diapositivas y limpieza de fotos antiguas en Storage.
- **En `index.html` / `js/hero-carousel.js`:** Carga con caché `localStorage` + actualización en segundo plano (*stale-while-revalidate*) para reflejar cambios del admin de inmediato con F5.

### B. Gestor de Líneas de Confección (`index.html`, `admin.html`, `js/admin.js`, `js/main.js`)
- **6 Tarjetas de Portada (`#rubros`) editables desde `admin.html`:** Guardadas en `catalogo-loyliz/rubros/lines.json` con subida de fotos WebP, edición de etiqueta/título/descripción y selector de **Encuadre de foto** (`Llenar Centro`, `Llenar Arriba` y `Completa Sin Recortar`) + vista previa `aspect-[3/2]` fiel a la portada.
- **Rutas de logos en `admin.html`:** Corregidas a `img/logos/`.

---

## 3. Completado anteriormente (2026-12-10)

### A. Pack Visual Premium (`index.html`, `css/styles.css`, `js/main.js`, `js/hero-carousel.js`)
- **Tipografía editorial:** Se añadió *Cormorant Garamond* en cursiva (`.editorial-accent`) combinada con *Montserrat* y *Open Sans*, más separadores editoriales con estrella `✦`.
- **Texturas textiles SVG:** Se aplicaron tramas finas `.bg-textile-ivory` y `.bg-textile-dark` para dar acabado táctil sin peticiones externas.
- **Header inteligente:** Compactación suave al hacer scroll, barra de progreso de lectura (`2.5px` en degradado Palo de Rosa), **Scroll Spy** en navegación desktop y menú móvil con animación suave.
- **Modal cinemático mejorado:**
  - Altura simétrica (`560px` en escritorio), foto a altura completa (`object-top`) y CTA de WhatsApp fijo en el pie.
  - **Lupa / Zoom textil (2.05×)** al pasar el cursor o tocar la foto del producto.
  - **Selector interactivo de tallas** conectado dinámicamente al botón y mensaje de WhatsApp.
  - Especificaciones depuradas sin duplicar `colores` ni `uso_recomendado`.
- **Limpieza y pulido:**
  - Se eliminó el botón flotante de selector de paletas (la paleta oficial ya quedó establecida).
  - Se agregó botón flotante **Volver arriba** con anillo SVG de progreso.
  - Se corrigieron rutas de logos a `img/logos/`, se refinó el 3D Tilt (máx. `3.2°`) con brillo **spotlight**, se extendió `prefers-reduced-motion` globalmente y se eliminaron los 404 de `img/hero-1..4.jpg`.

### B. Sistema de Variantes de Color con Cambio de Imagen (`admin.html`, `js/admin.js`, `js/catalog-service.js`, `js/main.js`, `css/styles.css`)
- **Sin migraciones SQL:** Las variantes se guardan en `productos.especificaciones.variantes_color` como `[{ nombre, hex, imageUrl, imageUrls }]`.
- **En `admin.html`:** Cada foto subida en la galería incluye selector de color visual, paleta rápida de 8 tonos textiles y nombre del tono; soporta múltiples vistas (frente, laterales, espalda) por color. La tabla de inventario muestra las bolitas de color configuradas.
- **En `index.html`:** Bolitas de color clicables tanto en las **tarjetas del catálogo** como en el **modal**, con cambio suave de foto, herencia del color elegido al abrir el modal y envío automático de **modelo + referencia + color + talla** a WhatsApp.

### C. Imágenes generadas del Sweater Hoodie Hello Kitty en Blanco Puro
- Guardadas y listas para subir desde `admin.html` en `img/productos/sweater-hello-kitty-blanco/`:
  - `hello-kitty-blanco-frente.jpg` (corregida con Hello Kitty sosteniendo la fresa en el brazo izquierdo)
  - `hello-kitty-blanco-lateral-izq.jpg`
  - `hello-kitty-blanco-lateral-der.jpg`
  - `hello-kitty-blanco-espalda.jpg`

### D. Estructura Multi-Equipo
- Creados `AGENTS.md`, `.agents/rules/loyliz-context.md`, `docs/ESTADO_PROYECTO.md`, `supabase/schema.sql`, `.editorconfig`, `.gitattributes` y `.gitignore` ampliado.

---

## 4. Pendientes sugeridos para la próxima sesión

1. **Terminar de cargar fotografías reales de taller desde `admin.html`:**
   - Completar las fotos del **Carrusel Hero** y de las **6 Líneas de Confección** (ahora editables directamente desde el panel sin tocar código).
   - Reemplazar las fotos de stock en `#calidad` si se requiere.
2. **Publicar el Sweater Hoodie Hello Kitty con variantes de color en `admin.html`:**
   - Subir las 4 fotos **Fucsia** (`#C91B62`) y las 4 fotos **Blanco Puro** desde `img/productos/sweater-hello-kitty-blanco/` (`#F8FAFC`).
   - Verificar las bolitas de color en `index.html` (tarjeta + modal + WhatsApp).
3. **Limpiar registros de prueba en Supabase (`admin.html`):**
   - Eliminar o editar modelos de prueba si aún quedan y verificar los productos activos.
4. **Limpieza opcional del repositorio:**
   - Revisar y eliminar la carpeta duplicada `img/productos/sweater-snoopy/Logos/` (ya no está referenciada; los logos oficiales viven en `img/logos/`).

---

## 5. Checklist al terminar cada sesión

- [ ] Probar cambios en `http://localhost:8080/` y `http://localhost:8080/admin.html`.
- [ ] Actualizar `?v=YYYYMMDD_NN` si se editaron JS/CSS.
- [ ] Actualizar esta bitácora (`docs/ESTADO_PROYECTO.md`).
- [ ] Ejecutar `git status`, `git commit` y `git push origin main`.
