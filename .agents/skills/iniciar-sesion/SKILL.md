---
name: iniciar-sesion
description: >-
  Rutina de inicio de jornada multi-equipo para el proyecto LOYLIZ. Activa este
  skill cuando el usuario diga "iniciar sesion", "iniciar sesión", "/iniciar-sesion",
  "comenzar a trabajar", "empezar sesion" o pida actualizar el repositorio local al
  arrancar en un equipo.
---

# Rutina: Iniciar Sesión (LOYLIZ Multi-Equipo)

Sigue estos pasos en orden cada vez que el usuario inicie su sesión de trabajo:

## 1. Verificar seguridad del árbol local antes de actualizar
Ejecuta en PowerShell:
```powershell
git status -s; git branch --show-current
```
- **Si hay cambios locales sin guardar:** NO los sobrescribas. Informa al usuario qué archivos tienen modificaciones locales y pregúntale si desea conservarlos (`git stash`) o revisarlos antes de hacer `git pull`.
- **Si el árbol está limpio:** continúa directamente al paso 2.

## 2. Sincronizar con GitHub (`origin/main`)
Ejecuta en PowerShell:
```powershell
git fetch origin; git pull origin main; git log -n 4 --oneline
```
Verifica que la rama `main` haya quedado actualizada sin conflictos.

## 3. Cargar el contexto vivo del proyecto
Lee los archivos:
- `docs/ESTADO_PROYECTO.md` (últimos avances y lista exacta de pendientes).
- `AGENTS.md` (reglas visuales y técnicas de LOYLIZ, si aún no están en contexto).

## 4. Verificar o levantar servidor local (`localhost:8080`)
Si el usuario va a probar la interfaz y no hay un servidor activo en el puerto `8080`, puedes levantar `npx http-server -p 8080 -c-1` como proceso daemon (`IsDaemon: true`) o indicarle el comando listo.

## 5. Entregar Resumen Ejecutivo de Inicio
Responde al usuario de forma breve y clara con:
1. **Estado de Git:** Confirmación de que el repositorio local está 100 % al día con GitHub (mencionando el último commit).
2. **Dónde quedamos:** Resumen de 2–3 líneas de lo último completado según `docs/ESTADO_PROYECTO.md`.
3. **Próximos pasos sugeridos:** Lista numerada de los pendientes actuales para que elija por cuál empezar.
4. **Accesos locales:** `http://localhost:8080/` y `http://localhost:8080/admin.html`.
