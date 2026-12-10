# ============================================================================
# LOYLIZ | Script de Cierre de Sesión Multi-Equipo (PowerShell)
# Uso: .\scripts\cerrar-sesion.ps1 -Mensaje "feat: resumen de lo trabajado"
# ============================================================================
param(
    [string]$Mensaje = ""
)

$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "`n=== LOYLIZ | CIERRE DE SESIÓN Y SINCRONIZACIÓN EN LA NUBE ===" -ForegroundColor Cyan

# 1. Validar sintaxis de archivos JavaScript
$jsFiles = @("js/catalog-service.js", "js/main.js", "js/admin.js", "js/hero-carousel.js")
foreach ($file in $jsFiles) {
    if (Test-Path $file) {
        node --check $file
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] Fallo de sintaxis en $file. Corrige antes de subir." -ForegroundColor Red
            exit 1
        }
    }
}
Write-Host "-> Sintaxis JavaScript verificada (OK)." -ForegroundColor Green

# 2. Comprobar si hay cambios por subir
$status = git status -s
if (-not $status) {
    Write-Host "-> No hay cambios locales pendientes. Sincronizando con origin/main..." -ForegroundColor Yellow
    git push origin main
    Write-Host "`nSesión cerrada: repositorio limpio y sincronizado.`n" -ForegroundColor Green
    exit 0
}

Write-Host "`n-> Archivos modificados en esta sesión:" -ForegroundColor Gray
Write-Host $status

if ([string]::IsNullOrWhiteSpace($Mensaje)) {
    $fecha = Get-Date -Format "yyyy-MM-dd HH:mm"
    $Mensaje = "chore(sesion): sincronizacion de avances ($fecha)"
}

# 3. Pull rebase preventivo, commit y push
Write-Host "`n-> Sincronizando con GitHub (origin/main)..." -ForegroundColor Gray
git pull --rebase origin main
git add -A
git commit -m $Mensaje
git push origin main

Write-Host "`n=== SESIÓN CERRADA CON ÉXITO: CAMBIOS DISPONIBLES EN GITHUB ===" -ForegroundColor Green
git log -n 2 --oneline
Write-Host ""
