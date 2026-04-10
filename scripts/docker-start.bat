@echo off
:: scripts/docker-start.bat
:: Quick start script for Docker Compose with microservices (Windows)

echo.
echo 🚀 TH Sport Microservices - Docker Quick Start (Windows)
echo ==============================================================
echo.

:: Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker is not installed or not in PATH. Please install Docker first.
    pause
    exit /b 1
)

:: Check if Docker Compose is installed
where docker-compose >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker Compose is not installed or not in PATH.
    pause
    exit /b 1
)

:: Create .env from .env.example if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
    echo ✅ .env file created. Please review and update sensitive values.
    echo.
)

:: Build images
echo 🔨 Building Docker images...
docker-compose build --no-cache
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

:: Start services
echo.
echo 🐳 Starting Docker services...
docker-compose up -d
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to start services
    pause
    exit /b 1
)

echo.
echo ⏳ Waiting for services to be healthy...
timeout /t 10 /nobreak

:: Health checks
echo.
echo ✅ Service Status:
echo ==============================================================
echo.

:: Check API Gateway
powershell -Command "try { Invoke-WebRequest -Uri 'http://localhost:3000/health' -UseBasicParsing -TimeoutSec 5 | Out-Null; Write-Host '✅ API Gateway (Customer BFF) - http://localhost:3000'; } catch { Write-Host '❌ API Gateway - Not responding'; }"

:: Check Admin BFF
powershell -Command "try { Invoke-WebRequest -Uri 'http://localhost:3100/health' -UseBasicParsing -TimeoutSec 5 | Out-Null; Write-Host '✅ Admin BFF - http://localhost:3100'; } catch { Write-Host '❌ Admin BFF - Not responding'; }"

:: Check Frontend
powershell -Command "try { Invoke-WebRequest -Uri 'http://localhost:5173' -UseBasicParsing -TimeoutSec 5 | Out-Null; Write-Host '✅ Frontend - http://localhost:5173'; } catch { Write-Host '❌ Frontend - Not responding'; }"

echo.
echo 🎉 Microservices started successfully!
echo ==============================================================
echo.
echo 📚 Service URLs:
echo   Frontend: http://localhost:5173
echo   API Gateway: http://localhost:3000
echo   Admin BFF: http://localhost:3100
echo   MongoDB: mongodb://localhost:27017
echo.
echo 📝 Microservice Ports:
echo   Identity Service: http://localhost:3001
echo   Catalog Service: http://localhost:3002
echo   Cart Service: http://localhost:3003
echo   Order Service: http://localhost:3004
echo   Inventory Service: http://localhost:3005
echo   Marketing Service: http://localhost:3006
echo   Feedback Service: http://localhost:3007
echo.
echo 🛑 To stop services: docker-compose down
echo 🔄 To view logs: docker-compose logs -f [service-name]
echo.
pause
