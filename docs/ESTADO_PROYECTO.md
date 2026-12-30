# Estado del Proyecto & Bitácora Multi-Equipo (Handoff)

> **Última actualización:** 2026-12-30  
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

## 2. Completado recientemente (2026-12-30)

### A. Skill de Producción Fotográfica LOYLIZ (`.agents/skills/loyliz-catalogo-imagenes/`)
- **Skill instalada y optimizada para Antigravity:** Creada `SKILL.md` con recursos visuales locales (`assets/paleta-loyliz.png` y `assets/isotipos-loyliz.png`) y 5 modos claros (`A` cuerpo completo con modelo, `B` conjunto sin modelo, `C` solo una pieza aislada, `D` variantes de color y `E` serie 360° en 8 ángulos).
- **Reglas anti-parpadeo y anti-saturación para 360°:** Fondo `#FAECDA` 100 % plano sin sombra de pared ni degradados, proporción uniforme `3:4` en los 8 frames y generación controlada en tandas de **2 en 2** para evitar errores `503`.

### B. Modal del Catálogo con Fondo Monograma Fijo LOYLIZ (`index.html`, `css/styles.css`, `js/main.js`)
- **Fondo monograma SVG fijo (`.bg-loyliz-monogram`):** Reemplazado el fondo difuminado (`#modal-image-backdrop`) por un patrón vectorial discreto con los isotipos LOYLIZ en los tonos oficiales sobre Marfil Cálido `#FAECDA`, eliminando el parpadeo lateral al girar en 360°.
- **Proporción equilibrada en escritorio (`44 %` foto / `56 %` ficha):** Reduce el espacio lateral sobrante en fotos verticales (`3:4` / `4:5`) y amplía el área de lectura de la ficha técnica. Cache-busting actualizado a `?v=20261230_01`.

### C. Serie 360° Camisa Set Clínico Nova (`LLZ-MED-95`) en Midnight Navy (`#152942`)
- Generados y guardados los 8 ángulos (`0°` a `315°`) en `img/productos/camisa-scrub-franja-360/midnight-navy/` (`camisa-01-000.jpg` .. `camisa-08-315.jpg`), listos para auto-detección en `admin.html`.

---

## 2A. Completado anteriormente (2026-12-29)

### A. Pulido del Modal, Visor 360° y Tarjetas del Catálogo (`index.html`, `js/main.js`)
- **Tarjetas del catálogo más limpias:** Categoría superior sin competencia de badges, se oculta `N colores` cuando hay *swatches* y se reubica `↻ 360°` en la esquina inferior derecha.
- **Esquina inferior derecha del modal libre para isotipo LOYLIZ:** Botón `Acercar · Zoom` movido a la esquina inferior izquierda junto a `↔ Gira`.
- **Visor 360° 100% manual y limpio:** Eliminados el botón/lógica de `Giro auto` y el indicador superior derecho de ángulo (`↻ 360° · 0°`).
- **Fondo difuminado automático (`#modal-image-backdrop`):** Funde bordes de fotos con distintos colores o sombreados de estudio sin recortar la prenda ni el isotipo.
- **Altura de imagen estable al cambiar de color:** La tira de miniaturas se mantiene visible incluso cuando un color tiene una sola foto (`totalThumbCount >= 1`), evitando saltos de tamaño.

### B. Barra de Acciones por Lote en Panel Admin (`admin.html`, `js/admin.js`)
- **Selección múltiple con Shift + clic:** Checkbox en cada miniatura y accesos rápidos (`Todas`, `Sin color`, `Ninguna`, `Eliminar seleccionadas`), reemplazando el botón confuso `Aplicar a fotos sin color`.
- **Asignación en lote:** Permite aplicar color, marcar/quitar `↻ 360°` y asignar el nombre de pieza (`Camisa`, `Pantalón`, etc.) a todas las fotos seleccionadas en un clic.

---

## 2B. Completado anteriormente (2026-12-28)

### A. Visor Interactivo 360° Multi-Color y Multi-Pieza en el Catálogo (`index.html`, `admin.html`, `css/styles.css`, `js/main.js`, `js/admin.js`, `js/catalog-service.js`)
- **Sin migraciones SQL:** Soporte completo de secuencias giratorias `360°` guardadas en `productos.especificaciones.variantes_color[].spin360Groups` (`[{ id, label, urls }]`) y retrocompatible con `spin360Urls` / `spin_360`.
- **Múltiples piezas 360° por color:** Un mismo modelo (como **Set Clínico Tokio `LLZ-MED-96`**) muestra miniaturas independientes por color (**Modelo**, **`↻ Pantalón`** y **`↻ Camisa`**). Al cambiar entre colores (*Verde Oliva*, *Azul Marino*, *Rosa Quirúrgico*), el modal conserva **tanto la pieza activa como el ángulo exacto de rotación**.
- **Visor 360° integrado en el modal:** Arrastre horizontal con mouse o táctil, botón **`Giro auto`**, indicador de ángulo (`↻ Camisa · 180°`) y modo **`Acercar · Zoom`** (2.05×) en cualquier ángulo.
- **Automatización por lotes en `admin.html`:** Ordenamiento numérico automático de archivos (`01..08`), auto-detección de `↻ 360°`, pieza (`Camisa` / `Pantalón`) y color RGB existente por nombre de archivo, botón **`Aplicar a fotos sin color`** y preservación atómica de `variantes_color` durante subidas largas.
- **48 vistas 360° generadas y calibradas (CIELAB) para Set Clínico Tokio (`LLZ-MED-96`):**
  - `img/productos/pantalon-tokio-360/{verde-oliva,azul-marino,rosa-quirurgico}/` (24 imágenes, 8 ángulos × 3 colores).
  - `img/productos/camisa-tokio-360/{verde-oliva,azul-marino,rosa-quirurgico}/` (24 imágenes, 8 ángulos × 3 colores).

### B. Pulido UX/UI en Catálogo, Móvil y Caché (`index.html`, `js/main.js`, `js/catalog-service.js`)
- **Mapeo de *slugs* de categorías (`resolveCategorySlug`):** Resuelto desfase entre tarjetas de portada (`sanitarios`, `deportivos`, `casual`, `franelas`, `infantil`) y *slugs* reales en Supabase (`sanitaria`, `deportiva-lvbp`, `tematica-casual`, `basicos-premium`, `infantil-juvenil`).
- **Miniaturas filtradas por color y conservación de vista:** El modal muestra únicamente las vistas del color seleccionado y mantiene la vista activa al cambiar de tono.
- **Encuadre y etiquetas mejoradas:** Prenda completa sin recorte por defecto (`object-contain` sobre fondo marfil `#f5efe8`), etiqueta clara **`Acercar · Zoom`** y separación flex en badges superiores de tarjetas para evitar solapamientos.
- **Optimización del modal en móvil:** Imagen equilibrada a `32dvh` (máx. `265px`) para triplicar el espacio de lectura de la ficha técnica manteniendo la prenda completa a la vista al cambiar colores.
- **Caché sincronizada entre pestañas (`v3`, TTL 45 s):** Invalidación vía `localStorage` (`loyliz_cache_bust_ts`) para reflejar cambios del admin de inmediato.

---

## 2C. Completado anteriormente (2026-12-17)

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

1. **Completar serie 360° del Pantalón Set Clínico Nova (`LLZ-MED-95`) en Vinotinto (`#5c222f`):**
   - Al restablecerse la cuota de generación de imágenes, ejecutar `/loyliz-catalogo-imagenes` (Modo C + Modo E, fondo `#FAECDA` 100 % plano, `3:4`, de 2 en 2) y guardar en `img/productos/pantalon-nova-360/vinotinto/`.
2. **Seguir cargando modelos reales de cada línea en `admin.html`:**
   - **Set Clínico Tokio (`LLZ-MED-96`)** ya quedó publicado en *Línea Sanitaria & Quirúrgica* con sus 3 colores + vistas 360° de pantalón y camisa.
   - Continuar con las demás líneas (*Jerseys Deportivos LVBP*, *Colecciones Temáticas & Casual*, *Franelas & Básicos Premium*, *Uniformes Corporativos*, *Infantil & Juvenil*).
3. **Publicar el Sweater Hoodie Hello Kitty con variantes de color en `admin.html`:**
   - Subir las 4 fotos **Fucsia** (`#C91B62`) y las 4 fotos **Blanco Puro** desde `img/productos/sweater-hello-kitty-blanco/` (`#F8FAFC`).
4. **Terminar de personalizar fotografías reales de portada desde `admin.html`:**
   - Revisar fotos definitivas del **Carrusel Hero**, de las **6 Líneas de Confección** y reemplazar fotos de stock en `#calidad` si se requiere.
5. **Limpiar registros de prueba en Supabase (`admin.html`):**
   - Eliminar o reemplazar modelos de prueba restantes (ej. `LLZ-KID-58`, `LLZ-BAS-29`) cuando se carguen prendas reales de esas líneas.
6. **Limpieza opcional del repositorio:**
   - Revisar y eliminar la carpeta duplicada `img/productos/sweater-snoopy/Logos/` (los logos oficiales viven en `img/logos/`).

---

## 5. Checklist al terminar cada sesión

- [ ] Probar cambios en `http://localhost:8080/` y `http://localhost:8080/admin.html`.
- [ ] Actualizar `?v=YYYYMMDD_NN` si se editaron JS/CSS.
- [ ] Actualizar esta bitácora (`docs/ESTADO_PROYECTO.md`).
- [ ] Ejecutar `git status`, `git commit` y `git push origin main`.
