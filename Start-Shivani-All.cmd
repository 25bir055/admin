@echo off
title SHIVANI SILKS - Full Stack E-Commerce Launcher (API + Web + Admin)
echo =========================================================================
echo               SHIVANI SILKS E-COMMERCE FULL STACK LAUNCHER
echo =========================================================================
echo.
echo Starting all 3 services:
echo 1. Backend API        : http://localhost:5000
echo 2. Customer Website   : http://localhost:3000
echo 3. Admin Portal       : http://localhost:3001
echo =========================================================================
echo.

cd /d "%~dp0"

REM Check server .env file
if not exist "server\.env" (
    echo Creating server\.env template...
    echo NODE_ENV=development> server\.env
    echo PORT=5000>> server\.env
    echo DATABASE_URL=postgresql://postgres.example:password@aws-0-ap-south-1.pooler.supabase.com:5432/postgres>> server\.env
    echo JWT_SECRET=shivani_silks_super_secret_jwt_key_32chars_long!>> server\.env
    echo CLIENT_ORIGINS=http://localhost:3000,http://localhost:3001>> server\.env
    echo SEED_ADMIN_EMAIL=admin@shivanisilks.com>> server\.env
    echo SEED_ADMIN_PASSWORD=AdminPassword123!>> server\.env
    echo Created server\.env. Please update DATABASE_URL with your Supabase connection string.
)

REM Start Backend API
echo Launching Backend API on Port 5000...
start "Shivani API (5000)" cmd /k "cd /d "%~dp0server" && npm install && npm run seed && npm start"

REM Start Customer Website
echo Launching Customer Website on Port 3000...
start "Shivani Customer Web (3000)" cmd /k "cd /d "%~dp0web" && npm install && npm run dev"

REM Start Admin Portal
echo Launching Admin Portal on Port 3001...
start "Shivani Admin Portal (3001)" cmd /k "cd /d "%~dp0admin" && npm install && npm run dev"

echo.
echo =========================================================================
echo All services launched in separate windows!
echo - Customer Website: http://localhost:3000
echo - Admin Portal: http://localhost:3001
echo - API Readiness: http://localhost:5000/ready
echo =========================================================================
pause
