# AGENTS.md — Contexto y Reglas del Proyecto LOYLIZ

Este archivo garantiza que cualquier desarrollador o agente de IA (Antigravity, Cursor, Codex, etc.) conserve el **100 % del contexto** al trabajar en este repositorio desde distintos equipos.

---

## 1. Resumen del Proyecto

- **Marca:** **LOYLIZ** — Diseño, Asesoría de Imagen & Confección Premium (Valencia, Edo. Carabobo, Venezuela).
- **WhatsApp oficial:** `+58 416-3329389` (`https://wa.me/584163329389`).
- **Arquitectura:** Web estática *Zero-Build* (HTML5 + Tailwind CSS CDN + CSS3 custom + Vanilla JS ES6+) conectada a **Supabase** (PostgreSQL REST API, Auth y Storage bucket público `catalogo-loyliz`).
- **Despliegue:** GitHub Pages desde la rama `main`:
  - Catálogo público: https://suyinisturiz.github.io/tienda-textil-catalogo/
  - Panel administrativo: https://suyinisturiz.github.io/tienda-textil-catalogo/admin.html
  - Repositorio: https://github.com/Suyinisturiz/tienda-textil-catalogo

---

## 2. Identidad Visual Oficial (Fija y Establecida)

> **IMPORTANTE:** La paleta oficial ya está definida. **No** reintroducir el botón flotante de selector de paletas (`theme-switcher.js` fue desconectado intencionalmente de `index.html`).

| Token CSS | HEX | Uso principal |
| :--- | :--- | :--- |
| `--color-navy` | `#152942` | Midnight Navy — títulos, botones primarios, badges, acentos estructurales |
| `--color-navy-dark` | `#060E11` | Azul Medianoche — footer, marquesina, secciones oscuras |
| `--color-gold` | `#D48C95` | Palo de Rosa — acentos luminosos, barra de progreso, estrellas, badges |
| `--color-gold-hover` | `#B36573` | Rosa Cenizo — acento tipográfico editorial sobre fondo claro y hovers |
| `--color-cream` | `#FAECDA` | Marfil Textil — fondos cálidos, skeletons y píldoras suaves |

- **Tipografías:**
  - **Editorial (acento cursivo):** `'Cormorant Garamond', Georgia, serif` (`.editorial-accent`)
  - **Display (títulos):** `'Montserrat', sans-serif`
  - **Cuerpo:** `'Open Sans', sans-serif`

---

## 3. Mapa de Archivos Clave

- `index.html` — Catálogo público, Hero con carrusel, Scroll Spy, barra de progreso, modal cinemático (lupa textil + selector de color + selector de talla) y cotizador WhatsApp.
- `admin.html` — Panel privado (Supabase Auth), CRUD de productos, compresión WebP en cliente y asignación visual de color/tono por fotografía.
- `css/styles.css` — Variables de marca, tipografía editorial, texturas textiles SVG (`.bg-textile-ivory`, `.bg-textile-dark`), spotlight + 3D tilt, swatches de color, lupa textil y `prefers-reduced-motion`.
- `js/supabase-config.js` — URL y publishable anon key de Supabase (`coedkmgwbuxskconzbdp.supabase.co`).
- `js/catalog-service.js` — Fetch a PostgREST + caché `sessionStorage` (TTL 5 min) + normalización de `colorVariants` (`especificaciones.variantes_color`) y fallback local.
- `js/main.js` — Render del catálogo, swatches interactivos en tarjetas y modal, lupa textil 2.05×, selector de talla conectado a WhatsApp, Scroll Spy, barra de progreso y botón "Volver arriba".
- `js/admin.js` — Auth Supabase, CRUD de `productos` y `producto_imagenes`, compresión WebP y persistencia de `variantes_color` dentro de `productos.especificaciones` (sin requerir migración SQL).
- `js/hero-carousel.js` — Carrusel del Hero auto-play (4.5 s) con soporte táctil y accesibilidad.
- `supabase/schema.sql` — Script SQL de permisos, RLS y bucket `catalogo-loyliz`.
- `ARQUITECTURA.md` — Memoria técnica completa del proyecto.
- `docs/ESTADO_PROYECTO.md` — **Bitácora viva de continuidad (handoff)** entre equipos.

---

## 4. Convenciones Técnicas y Reglas de Trabajo

1. **Al iniciar sesión en cualquier equipo (Rutina `iniciar sesión`):**
   - Si el usuario escribe **"iniciar sesión"** (o `/iniciar-sesion`), ejecuta la rutina en `.agents/skills/iniciar-sesion/SKILL.md` (o `.\scripts\iniciar-sesion.ps1` en consola).
   - Ejecutar `git pull origin main` y leer `docs/ESTADO_PROYECTO.md` para retomar exactamente donde quedó la última sesión.
2. **Cache-busting obligatorio:**
   - Al modificar `css/styles.css`, `js/main.js`, `js/catalog-service.js`, `js/hero-carousel.js` o `js/admin.js`, incrementar el parámetro `?v=YYYYMMDD_NN` en `index.html` y/o `admin.html`.
3. **Variantes de color sin migraciones SQL:**
   - Se almacenan en `productos.especificaciones.variantes_color` como arreglo `[{ nombre, hex, imageUrl, imageUrls }]`.
   - Mantener `variantes_color`, `colores` y `uso_recomendado` filtrados en la tabla de especificaciones libres del modal y del admin para evitar duplicados.
4. **Rutas de logos:**
   - Usar siempre `img/logos/` (no `img/productos/sweater-snoopy/Logos/`).
5. **Seguridad:**
   - Nunca guardar contraseñas, `service_role` keys ni `datos_SUPABASE.txt` en el repositorio.
6. **Al cerrar sesión en un equipo (Rutina `cerrar sesión`):**
   - Si el usuario escribe **"cerrar sesión"** / **"cierre de sesión"** (o `/cerrar-sesion`), ejecuta la rutina en `.agents/skills/cerrar-sesion/SKILL.md` (o `.\scripts\cerrar-sesion.ps1` en consola).
   - Actualizar `docs/ESTADO_PROYECTO.md` con lo hecho y los siguientes pasos.
   - Verificar sintaxis (`node --check js/*.js`) y probar localmente (`npx http-server -p 8080 -c-1`).
   - Hacer `git add`, `git commit` descriptivo y `git push origin main`.
