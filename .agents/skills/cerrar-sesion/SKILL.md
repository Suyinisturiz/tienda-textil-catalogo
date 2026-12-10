---
name: cerrar-sesion
description: >-
  Rutina de cierre de jornada multi-equipo para el proyecto LOYLIZ. Activa este
  skill cuando el usuario diga "cerrar sesion", "cerrar sesión", "cierre de sesion",
  "cierre de sesión", "/cerrar-sesion", "terminar por hoy" o pida guardar el contexto
  y subir los avances a GitHub al finalizar de trabajar.
---

# Rutina: Cerrar Sesión (LOYLIZ Multi-Equipo)

Sigue estos pasos en orden cada vez que el usuario pida cerrar su sesión de trabajo:

## 1. Inspeccionar cambios realizados en la sesión
Ejecuta en PowerShell:
```powershell
git status -s; git diff --stat
```

## 2. Auditoría rápida de calidad, caché y seguridad
1. **Sintaxis JavaScript:** Si se modificó algún archivo en `js/`, verifica que no tenga errores de sintaxis:
   ```powershell
   node --check js/catalog-service.js; node --check js/main.js; node --check js/admin.js; node --check js/hero-carousel.js
   ```
2. **Cache-busting:** Si se modificó `css/styles.css` o archivos en `js/`, verifica que el parámetro `?v=YYYYMMDD_NN` en `index.html` y/o `admin.html` haya sido incrementado en esta sesión; si falta, actualízalo antes de hacer commit.
3. **Seguridad:** Confirma que ningún archivo sensible (`datos_SUPABASE.txt`, `.env`, contraseñas o claves privadas) esté incluido en los archivos a confirmar.

## 3. Actualizar la bitácora viva (`docs/ESTADO_PROYECTO.md`)
Edita `docs/ESTADO_PROYECTO.md` para dejar el contexto listo para el próximo equipo:
- Actualiza la fecha de **Última actualización**.
- Registra en **Completado recientemente** lo que se construyó o corrigió en esta sesión.
- Actualiza la sección **Pendientes sugeridos para la próxima sesión** (marcando o quitando lo ya terminado y anotando lo que sigue).

## 4. Sincronizar y subir todo a GitHub (`origin/main`)
1. Trae posibles cambios remotos primero para evitar choques:
   ```powershell
   git pull --rebase origin main
   ```
2. Agrupa y confirma todos los cambios con mensaje(s) claro(s) usando Conventional Commits (`feat:`, `fix:`, `docs:`, `assets:`, `chore:`):
   ```powershell
   git add -A
   git commit -m "tipo(alcance): resumen claro de los avances de la sesion"
   git push origin main
   ```
3. Verifica que `git status -s` quede completamente vacío (`working tree clean`).

## 5. Entregar Resumen de Cierre
Confirma al usuario:
1. El hash y mensaje del commit subido a `origin/main`.
2. Qué quedó anotado en `docs/ESTADO_PROYECTO.md` para su próxima conexión.
3. Recordatorio de que en el otro equipo solo necesitará escribir **`iniciar sesión`**.
