@echo off
setlocal

cd /d "%~dp0"

echo ============================================================
echo SAP CAP AI Maintenance Cockpit
echo Local portfolio demo - CAP/OData + Predictive Maintenance
echo ============================================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found. Please install Node.js first.
  echo Download: https://nodejs.org/
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo ERROR: npm install failed.
    pause
    exit /b 1
  )
)

echo Deploying local SQLite demo database...
call npm run deploy
if errorlevel 1 (
  echo ERROR: database deploy failed.
  pause
  exit /b 1
)

echo.
echo Starting CAP server on http://localhost:4004 ...
echo.
echo Useful demo URLs:
echo   SAP dashboard:   http://localhost:4004/
echo   Service index:   http://localhost:4004/odata/v4/maintenance
echo   Equipments:      http://localhost:4004/odata/v4/maintenance/Equipments
echo   Notifications:   http://localhost:4004/odata/v4/maintenance/MaintenanceNotifications
echo   AI Observability:http://localhost:4004/odata/v4/maintenance/AiRequests
echo   Metadata:        http://localhost:4004/odata/v4/maintenance/$metadata
echo.
echo Demo action to mention:
echo   getEquipmentHealthSummary - combines equipment master data, sensor readings and notifications.
echo.

start "" "http://localhost:4004/"

call npm start

pause
