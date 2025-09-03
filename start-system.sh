#!/bin/bash

echo "========================================="
echo "AI-Enhanced Security Management System"
echo "Maharashtra Prison Management"
echo "========================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Function to display menu
show_menu() {
    echo ""
    echo "Select an option:"
    echo "1) Start all services (Docker)"
    echo "2) Start development mode (local)"
    echo "3) Install dependencies"
    echo "4) Build production"
    echo "5) Stop all services"
    echo "6) View logs"
    echo "7) Reset database"
    echo "8) Exit"
    echo ""
}

# Install dependencies
install_deps() {
    echo "Installing frontend dependencies..."
    npm install
    
    echo "Installing server dependencies..."
    cd server
    npm install
    cd ..
    
    echo "Dependencies installed successfully!"
}

# Start development mode
start_dev() {
    echo "Starting development servers..."
    
    # Start frontend
    echo "Starting frontend..."
    npm run dev &
    
    # Start WebSocket server
    echo "Starting WebSocket server..."
    cd server
    npm run dev &
    cd ..
    
    echo "Development servers started!"
    echo "Frontend: http://localhost:5173"
    echo "WebSocket: ws://localhost:8080"
}

# Start Docker services
start_docker() {
    echo "Starting Docker services..."
    docker-compose up -d
    
    echo "Waiting for services to be ready..."
    sleep 10
    
    echo "Services started successfully!"
    echo "Frontend: http://localhost"
    echo "API: http://localhost:3000"
    echo "WebSocket: ws://localhost:8080"
    echo "Blockchain: http://localhost:8545"
}

# Stop all services
stop_services() {
    echo "Stopping all services..."
    
    # Stop Docker services
    docker-compose down
    
    # Kill local development servers
    pkill -f "npm run dev"
    pkill -f "node"
    
    echo "All services stopped!"
}

# View logs
view_logs() {
    echo "Select service to view logs:"
    echo "1) All services"
    echo "2) Frontend"
    echo "3) WebSocket server"
    echo "4) Backend"
    echo "5) Blockchain"
    
    read -p "Enter choice: " log_choice
    
    case $log_choice in
        1) docker-compose logs -f ;;
        2) docker-compose logs -f frontend ;;
        3) docker-compose logs -f websocket ;;
        4) docker-compose logs -f backend ;;
        5) docker-compose logs -f blockchain ;;
        *) echo "Invalid choice" ;;
    esac
}

# Reset database
reset_db() {
    read -p "Are you sure you want to reset the database? (y/n): " confirm
    if [ "$confirm" = "y" ]; then
        echo "Resetting database..."
        docker-compose down -v
        docker-compose up -d postgres
        echo "Database reset complete!"
    fi
}

# Build for production
build_prod() {
    echo "Building for production..."
    
    # Build frontend
    npm run build
    
    # Build server
    cd server
    npm run build
    cd ..
    
    # Build Docker images
    docker-compose build
    
    echo "Production build complete!"
}

# Main loop
while true; do
    show_menu
    read -p "Enter your choice: " choice
    
    case $choice in
        1) start_docker ;;
        2) start_dev ;;
        3) install_deps ;;
        4) build_prod ;;
        5) stop_services ;;
        6) view_logs ;;
        7) reset_db ;;
        8) echo "Exiting..."; exit 0 ;;
        *) echo "Invalid option. Please try again." ;;
    esac
done
