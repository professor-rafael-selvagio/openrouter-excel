@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "INSTALL_DIR=%LOCALAPPDATA%\OpenRouterExcel"
set "ADDIN_ID=f4e2a8c1-7b3d-4e9a-9c5f-2d8a1b4e6f03"
set "REG_PATH=HKCU\Software\Microsoft\Office\16.0\WEF\Developer"
set "MANIFEST_URL=https://raw.githubusercontent.com/professor-rafael-selvagio/openrouter-excel/main/manifest.xml"

echo ==================================================
echo   Instalador: OpenRouter AI para Excel (Windows)
echo ==================================================
echo.

if not exist "%INSTALL_DIR%" (
  mkdir "%INSTALL_DIR%"
)

echo [1/2] Baixando/copiando manifest.xml...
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

echo [2/2] Registrando suplemento no Excel (sem precisar de Administrador)...
reg add "%REG_PATH%" /v "%ADDIN_ID%" /t REG_SZ /d "%INSTALL_DIR%\manifest.xml" /f >nul
if errorlevel 1 (
  echo.
  echo ERRO: Nao foi possivel gravar no Registro do usuario ^(HKCU^).
  echo Se as politicas da empresa bloquearem edicao de registro, use o Excel na Web
  echo ^(Inserir ^> Suplementos ^> Carregar Meu Suplemento^) com o arquivo manifest.xml.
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
echo   2. Clique no botao "OpenRouter AI" na aba "Pagina Inicial"
echo      ^(ou va em Pagina Inicial ^> Suplementos ^> Mais Suplementos ^>
echo      Meus Suplementos ^> Suplementos do Desenvolvedor ^> OpenRouter AI^).
echo.
echo Na primeira abertura, informe sua chave de API do OpenRouter.
echo.
pause
