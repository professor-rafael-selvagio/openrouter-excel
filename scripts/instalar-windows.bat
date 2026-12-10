@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "INSTALL_DIR=%LOCALAPPDATA%\OpenRouterExcel"
set "SHARE_NAME=OpenRouterExcel"
set "CATALOG_ID={D1A9E5B2-4F6C-4A8E-9B2D-7C3F1E8A4B10}"
set "REG_PATH=HKCU\Software\Microsoft\Office\16.0\WEF\TrustedCatalogs\%CATALOG_ID%"
set "MANIFEST_URL=https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml"

echo ==================================================
echo   Instalador: OpenRouter AI para Excel (Windows)
echo ==================================================
echo.

if not exist "%INSTALL_DIR%" (
  mkdir "%INSTALL_DIR%"
)

echo [1/3] Preparando manifest.xml...
if exist "%~dp0manifest.xml" (
  copy /Y "%~dp0manifest.xml" "%INSTALL_DIR%\manifest.xml" >nul
) else if exist "%~dp0..\manifest.xml" (
  copy /Y "%~dp0..\manifest.xml" "%INSTALL_DIR%\manifest.xml" >nul
) else (
  curl.exe -fsSL "%MANIFEST_URL%" -o "%INSTALL_DIR%\manifest.xml" 2>nul
  if errorlevel 1 (
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '%MANIFEST_URL%' -OutFile '%INSTALL_DIR%\manifest.xml' -UseBasicParsing"
  )
)

if not exist "%INSTALL_DIR%\manifest.xml" (
  echo.
  echo ERRO: Nao foi possivel baixar ou copiar o manifest.xml.
  echo Verifique sua conexao com a internet e tente novamente.
  pause
  exit /b 1
)

echo [2/3] Registrando catalogo confiavel no Excel...
reg add "%REG_PATH%" /v Id /t REG_SZ /d "%CATALOG_ID%" /f >nul
reg add "%REG_PATH%" /v Url /t REG_SZ /d "\\%COMPUTERNAME%\%SHARE_NAME%" /f >nul
reg add "%REG_PATH%" /v Flags /t REG_DWORD /d 1 /f >nul

echo [3/3] Criando compartilhamento local (%SHARE_NAME%)...
net share "%SHARE_NAME%" /delete /y >nul 2>&1
net share "%SHARE_NAME%=%INSTALL_DIR%" /GRANT:Everyone,READ >nul 2>&1
if errorlevel 1 (
  echo Solicitando permissao de Administrador para compartilhar a pasta local...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process cmd -Verb RunAs -Wait -ArgumentList '/c net share %SHARE_NAME% /delete /y >nul 2>&1 & net share %SHARE_NAME%=\"%INSTALL_DIR%\" /GRANT:Everyone,READ'"
)

net share "%SHARE_NAME%" >nul 2>&1
if errorlevel 1 (
  echo.
  echo AVISO: Nao foi possivel criar o compartilhamento "%SHARE_NAME%".
  echo Se voce cancelou a janela de Administrador, execute este arquivo novamente e clique em "Sim".
  pause
  exit /b 1
)

echo.
echo ==================================================
echo   Instalacao concluida com sucesso!
echo ==================================================
echo.
echo Proximos passos no Excel:
echo   1. Feche e abra novamente o Microsoft Excel.
echo   2. Va em Pagina Inicial ^> Suplementos ^> Mais Suplementos
echo      (ou Inserir ^> Meus Suplementos).
echo   3. Clique na aba "Pasta Compartilhada".
echo   4. Selecione "OpenRouter AI" e clique em "Adicionar".
echo.
echo Na primeira abertura, informe sua chave de API do OpenRouter.
echo.
pause
