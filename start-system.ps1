# AI-Enhanced Security Management System Startup Script
# Maharashtra Prison Management

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "AI-Enhanced Security Management System" -ForegroundColor Yellow
Write-Host "Maharashtra Prison Management" -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Cyan

# Check if Docker is installed
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerInstalled) {
    Write-Host "Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Function to display menu
function Show-Menu {
    Write-Host ""
    Write-Host "Select an option:" -ForegroundColor Green
    Write-Host "1) Start all services (Docker)" -ForegroundColor White
    Write-Host "2) Start development mode (local)" -ForegroundColor White
    Write-Host "3) Install dependencies" -ForegroundColor White
    Write-Host "4) Build production" -ForegroundColor White
    Write-Host "5) Stop all services" -ForegroundColor White
    Write-Host "6) View logs" -ForegroundColor White
    Write-Host "7) Reset database" -ForegroundColor White
    Write-Host "8) Exit" -ForegroundColor White
    Write-Host ""
}

# Install dependencies
function Install-Dependencies {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
    
    Write-Host "Installing server dependencies..." -ForegroundColor Yellow
    Set-Location -Path "server"
    npm install
    Set-Location -Path ".."
    
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
}

# Start development mode
function Start-DevMode {
    Write-Host "Starting development servers..." -ForegroundColor Yellow
    
    # Start frontend in new window
    Write-Host "Starting frontend..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"
    
    # Start WebSocket server in new window
    Write-Host "Starting WebSocket server..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; npm run dev"
    
    Write-Host "Development servers started!" -ForegroundColor Green
    Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
    Write-Host "WebSocket: ws://localhost:8080" -ForegroundColor Cyan
}

# Start Docker services
function Start-Docker {
    Write-Host "Starting Docker services..." -ForegroundColor Yellow
    docker-compose up -d
    
    Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
    
    Write-Host "Services started successfully!" -ForegroundColor Green
    Write-Host "Frontend: http://localhost" -ForegroundColor Cyan
    Write-Host "API: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "WebSocket: ws://localhost:8080" -ForegroundColor Cyan
    Write-Host "Blockchain: http://localhost:8545" -ForegroundColor Cyan
}

# Stop all services
function Stop-Services {
    Write-Host "Stopping all services..." -ForegroundColor Yellow
    
    # Stop Docker services
    docker-compose down
    
    # Stop Node processes
    Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
    
    Write-Host "All services stopped!" -ForegroundColor Green
}

# View logs
function View-Logs {
    Write-Host "Select service to view logs:" -ForegroundColor Green
    Write-Host "1) All services" -ForegroundColor White
    Write-Host "2) Frontend" -ForegroundColor White
    Write-Host "3) WebSocket server" -ForegroundColor White
    Write-Host "4) Backend" -ForegroundColor White
    Write-Host "5) Blockchain" -ForegroundColor White
    
    $logChoice = Read-Host "Enter choice"
    
    switch ($logChoice) {
        "1" { docker-compose logs -f }
        "2" { docker-compose logs -f frontend }
        "3" { docker-compose logs -f websocket }
        "4" { docker-compose logs -f backend }
        "5" { docker-compose logs -f blockchain }
        default { Write-Host "Invalid choice" -ForegroundColor Red }
    }
}

# Reset database
function Reset-Database {
    $confirm = Read-Host "Are you sure you want to reset the database? (y/n)"
    if ($confirm -eq "y") {
        Write-Host "Resetting database..." -ForegroundColor Yellow
        docker-compose down -v
        docker-compose up -d postgres
        Write-Host "Database reset complete!" -ForegroundColor Green
    }
}

# Build for production
function Build-Production {
    Write-Host "Building for production..." -ForegroundColor Yellow
    
    # Build frontend
    npm run build
    
    # Build server
    Set-Location -Path "server"
    npm run build
    Set-Location -Path ".."
    
    # Build Docker images
    docker-compose build
    
    Write-Host "Production build complete!" -ForegroundColor Green
}

# Main loop
while ($true) {
    Show-Menu
    $choice = Read-Host "Enter your choice"
    
    switch ($choice) {
        "1" { Start-Docker }
        "2" { Start-DevMode }
        "3" { Install-Dependencies }
        "4" { Build-Production }
        "5" { Stop-Services }
        "6" { View-Logs }
        "7" { Reset-Database }
        "8" { 
            Write-Host "Exiting..." -ForegroundColor Yellow
            exit 0 
        }
        default { 
            Write-Host "Invalid option. Please try again." -ForegroundColor Red 
        }
    }
}
