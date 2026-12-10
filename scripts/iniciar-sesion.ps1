# ============================================================================
# LOYLIZ | Script de Inicio de Sesión Multi-Equipo (PowerShell)
# Uso: .\scripts\iniciar-sesion.ps1 [-StartServer]
# ============================================================================
param(
    [switch]$StartServer
)

$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "`n=== LOYLIZ | INICIANDO SESIÓN DE TRABAJO ===" -ForegroundColor Cyan

# 1. Verificar cambios locales sin confirmar
$dirty = git status -s
if ($dirty) {
    Write-Host "`n[ATENCIÓN] Tienes cambios locales sin confirmar:" -ForegroundColor Yellow
    Write-Host $dirty
    Write-Host "Guárdalos o haz 'git stash' antes de hacer pull para no perder nada.`n" -ForegroundColor Yellow
    exit 1
}

# 2. Actualizar repositorio desde GitHub
Write-Host "`n-> Descargando últimos cambios de GitHub (origin/main)..." -ForegroundColor Gray
git pull origin main

Write-Host "`n-> Últimos commits en el repositorio:" -ForegroundColor Gray
git log -n 3 --oneline

# 3. Mostrar resumen rápido de ESTADO_PROYECTO.md
if (Test-Path "docs/ESTADO_PROYECTO.md") {
    Write-Host "`n-> Contexto cargado en docs/ESTADO_PROYECTO.md (ábrelo o escribe 'iniciar sesión' en Antigravity)." -ForegroundColor Green
}

# 4. Opcional: levantar servidor local en puerto 8080
if ($StartServer) {
    Write-Host "`n-> Levantando servidor local en http://localhost:8080/ ..." -ForegroundColor Cyan
    npx http-server -p 8080 -c-1
} else {
    Write-Host "`nListo para trabajar. Para levantar el servidor web ejecuta:" -ForegroundColor Green
    Write-Host "  npx http-server -p 8080 -c-1`n" -ForegroundColor White
}
