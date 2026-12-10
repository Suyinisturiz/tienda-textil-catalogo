---
trigger: always_on
---

# Contexto Persistente del Workspace LOYLIZ

Al iniciar cualquier conversación o tarea en este repositorio (`tienda-textil-catalogo`):

1. Lee `AGENTS.md` y `docs/ESTADO_PROYECTO.md` si necesitas contexto del estado actual, decisiones de diseño o pendientes entre equipos.
2. Respeta estrictamente el Brand Kit oficial ya establecido (Midnight Navy `#152942`, Azul Medianoche `#060E11`, Palo de Rosa `#D48C95`, Rosa Cenizo `#B36573`, Marfil Textil `#FAECDA`) y la tipografía editorial (`Cormorant Garamond` + `Montserrat` + `Open Sans`). No reintroducir el selector flotante de paletas.
3. Si editas archivos JS o CSS, recuerda actualizar el parámetro de cache-busting `?v=YYYYMMDD_NN` en `index.html` o `admin.html` y verificar la sintaxis con `node --check`.
4. Antes de realizar un `git push` de cierre de sesión, actualiza `docs/ESTADO_PROYECTO.md` con lo avanzado y lo pendiente para el próximo equipo.
5. Nunca incluir credenciales privadas, contraseñas de Supabase Auth ni archivos locales como `datos_SUPABASE.txt` en commits.
6. **Rutinas rápidas del usuario:**
   - Cuando el usuario diga **"iniciar sesión"** / **"iniciar sesion"** (o `/iniciar-sesion`), lee y ejecuta inmediatamente el skill `.agents/skills/iniciar-sesion/SKILL.md` (verifica estado local, hace `git pull origin main`, lee `docs/ESTADO_PROYECTO.md` y resume pendientes).
   - Cuando el usuario diga **"cerrar sesión"** / **"cerrar sesion"** / **"cierre de sesión"** (o `/cerrar-sesion`), lee y ejecuta inmediatamente el skill `.agents/skills/cerrar-sesion/SKILL.md` (verifica sintaxis JS y cache-busting, actualiza `docs/ESTADO_PROYECTO.md`, hace `git commit` y `git push origin main`).
