@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "INSTALL_DIR=%LOCALAPPDATA%\OpenRouterExcel"
set "ADDIN_ID=f4e2a8c1-7b3d-4e9a-9c5f-2d8a1b4e6f03"
set "REG_DEV=HKCU\Software\Microsoft\Office\16.0\WEF\Developer"
set "REG_OLD_CATALOG=HKCU\Software\Microsoft\Office\16.0\WEF\TrustedCatalogs\{D1A9E5B2-4F6C-4A8E-9B2D-7C3F1E8A4B10}"

echo ==================================================
echo   Desinstalador: OpenRouter AI para Excel
echo ==================================================
echo.

echo [1/2] Removendo registro do suplemento no Excel...
reg delete "%REG_DEV%" /v "%ADDIN_ID%" /f >nul 2>&1
reg delete "%REG_OLD_CATALOG%" /f >nul 2>&1

echo [2/2] Removendo arquivos locais...
if exist "%INSTALL_DIR%" (
  rmdir /S /Q "%INSTALL_DIR%"
)

echo.
echo Suplemento OpenRouter AI removido com sucesso.
echo Reinicie o Microsoft Excel para concluir.
echo.
pause
