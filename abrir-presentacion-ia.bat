@echo off
setlocal EnableDelayedExpansion

set "PROJECT_DIR=%~dp0"
set "URL=http://localhost:3000"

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

powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if %errorlevel%==0 (
  echo El servidor ya esta activo. Abriendo navegador...
  start "" "%URL%"
  exit /b 0
)

echo Iniciando presentacion en modo desarrollo...
start "Presentacion IA - Dev Server" cmd /k "cd /d ""%PROJECT_DIR%"" && npm run dev"

echo Esperando a que el servidor responda...
for /l %%i in (1,1,60) do (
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
