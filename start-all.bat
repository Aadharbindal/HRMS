@echo off
echo Starting HRMS Backend (API)...
start cmd /c "cd /d ""%~dp0HRMS_Modular_Monolithic_BolierPlate Without Git\HRMS_Modular_Monolithic_BolierPlate Without Git\API\HRMS.API"" && dotnet run"

echo Starting HRMS Frontend (Next.js)...
start cmd /c "cd /d ""%~dp0nextjs-boiler-plate-v16.0.3"" && npm run dev"

echo Both services are starting!
echo Please wait a few seconds and then visit: http://localhost:3000
