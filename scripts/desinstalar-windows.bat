@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "INSTALL_DIR=%LOCALAPPDATA%\OpenRouterExcel"
set "SHARE_NAME=OpenRouterExcel"
set "CATALOG_ID={D1A9E5B2-4F6C-4A8E-9B2D-7C3F1E8A4B10}"
set "REG_PATH=HKCU\Software\Microsoft\Office\16.0\WEF\TrustedCatalogs\%CATALOG_ID%"

echo ==================================================
echo   Desinstalador: OpenRouter AI para Excel
echo ==================================================
echo.

echo [1/3] Removendo registro do catalogo confiavel...
reg delete "%REG_PATH%" /f >nul 2>&1

echo [2/3] Removendo compartilhamento local...
net share "%SHARE_NAME%" /delete /y >nul 2>&1
if errorlevel 1 (
  net share "%SHARE_NAME%" >nul 2>&1
  if not errorlevel 1 (
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process cmd -Verb RunAs -Wait -ArgumentList '/c net share %SHARE_NAME% /delete /y'"
  )
)

echo [3/3] Removendo arquivos locais...
if exist "%INSTALL_DIR%" (
  rmdir /S /Q "%INSTALL_DIR%"
)

echo.
echo Suplemento OpenRouter AI removido com sucesso.
echo Reinicie o Microsoft Excel para concluir.
echo.
pause
