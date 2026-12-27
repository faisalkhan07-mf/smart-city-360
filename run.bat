@echo off
setlocal
cd /d "%~dp0"
title SMART CITY 360

call :findpython
if defined PY goto havepython
echo Python not found. Installing Python 3.13, internet needed. Please wait...
winget install -e --id Python.Python.3.13 --scope user --accept-source-agreements --accept-package-agreements
call :findpython
if defined PY goto havepython
echo.
echo Python install failed. Take a screenshot of this window.
pause
exit /b 1

:havepython
echo Python: %PY%
where npm >nul 2>nul
if not errorlevel 1 goto havenode
echo Installing Node.js, internet needed...
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
echo Close this window and double-click run.bat again.
pause
exit /b

:havenode
backend\.venv\Scripts\python.exe -c "import sys" >nul 2>nul
if errorlevel 1 "%PY%" -m venv --clear backend\.venv
backend\.venv\Scripts\python.exe -c "import fastapi, uvicorn" >nul 2>nul
if errorlevel 1 (
  echo Installing backend packages...
  backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
)
backend\.venv\Scripts\python.exe -c "import fastapi, uvicorn" >nul 2>nul
if errorlevel 1 (
  echo.
  echo Backend packages did not install. Check internet and take a screenshot.
  pause
  exit /b 1
)
if not exist "frontend\node_modules" (
  echo Installing frontend packages...
  pushd frontend
  call npm install
  popd
)

echo Starting SMART CITY 360...
start "SMART CITY 360 Backend" /min /d "%~dp0backend" cmd /k ".venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000"
start "SMART CITY 360 Frontend" /min /d "%~dp0frontend" cmd /k "npm run dev"

set /a tries=0
:waitloop
set /a tries+=1
if %tries% gtr 45 goto failed
timeout /t 2 /nobreak >nul
powershell -NoProfile -Command "try{Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8000/api/health | Out-Null; Invoke-WebRequest -UseBasicParsing http://127.0.0.1:5173 | Out-Null; exit 0}catch{exit 1}"
if errorlevel 1 goto waitloop
echo Ready. Opening browser...
start http://127.0.0.1:5173
echo Run stop.bat to shut down.
pause
exit /b

:failed
echo.
echo Server did not start. Open the minimized Backend window and take a screenshot.
pause
exit /b 1

:findpython
set "PY="
for /f "delims=" %%P in ('py -3 -c "import sys;print(sys.executable)" 2^>nul') do set "PY=%%P"
if exist "%PY%" exit /b
for /f "delims=" %%P in ('python -c "import sys;print(sys.executable)" 2^>nul') do set "PY=%%P"
if exist "%PY%" exit /b
for %%V in (314 313 312) do (
  if exist "%LocalAppData%\Programs\Python\Python%%V\python.exe" (
    set "PY=%LocalAppData%\Programs\Python\Python%%V\python.exe"
    exit /b
  )
)
set "PY="
exit /b
