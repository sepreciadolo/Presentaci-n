@echo off
setlocal EnableDelayedExpansion

set "PROJECT_DIR=%~dp0"
set "PORT=3000"
set "URL=http://localhost:%PORT%"

where npm >nul 2>&1
if errorlevel 1 (
  echo ERROR: npm no esta disponible en esta terminal.
  echo Instala Node.js desde https://nodejs.org y vuelve a intentar.
  pause
  exit /b 1
)

cd /d "%PROJECT_DIR%"

if not exist "node_modules" (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 (
    echo ERROR: Fallo npm install.
    pause
    exit /b 1
  )
)

echo Cerrando cualquier servidor previo en puerto %PORT%...
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  if not "%%P"=="0" taskkill /PID %%P /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

if exist ".next" rmdir /s /q ".next" >nul 2>&1
if exist ".next-local" rmdir /s /q ".next-local" >nul 2>&1

echo Iniciando presentacion en modo desarrollo (webpack estable)...
start "Presentacion IA - Dev Server" cmd /k "cd /d ""%PROJECT_DIR%"" && npm run dev -- --webpack --port %PORT%"

echo Esperando a que el servidor responda...
for /l %%i in (1,1,90) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
  if !errorlevel! == 0 (
    start "" "%URL%"
    echo Listo.
    exit /b 0
  )
  timeout /t 1 /nobreak >nul
)

echo No se pudo confirmar el arranque automatico, pero abrire la URL igualmente.
start "" "%URL%"
exit /b 0
