#!/bin/bash

# AI-Enhanced Security Management System - Deployment Script
# This script handles deployment to different environments

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="AI-Enhanced Security Management System"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="./backups"

# Function to print colored output
print_message() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Function to check prerequisites
check_prerequisites() {
    print_message "$YELLOW" "Checking prerequisites..."
    
    # Check for required commands
    local commands=("docker" "docker-compose" "git" "npm")
    for cmd in "${commands[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            print_message "$RED" "Error: $cmd is not installed"
            exit 1
        fi
    done
    
    print_message "$GREEN" "All prerequisites met ✓"
}

# Function to load environment variables
load_environment() {
    local env=$1
    local env_file=".env.$env"
    
    if [ ! -f "$env_file" ]; then
        print_message "$RED" "Error: Environment file $env_file not found"
        exit 1
    fi
    
    print_message "$YELLOW" "Loading environment: $env"
    export $(cat $env_file | grep -v '^#' | xargs)
}

# Function to backup current deployment
backup_deployment() {
    print_message "$YELLOW" "Creating backup..."
    
    mkdir -p $BACKUP_DIR
    
    # Backup database
    if [ "$BACKUP_DATABASE" = "true" ]; then
        docker-compose exec -T postgres pg_dump -U $POSTGRES_USER $POSTGRES_DB > "$BACKUP_DIR/db_backup_$TIMESTAMP.sql"
        print_message "$GREEN" "Database backed up ✓"
    fi
    
    # Backup volumes
    if [ "$BACKUP_VOLUMES" = "true" ]; then
        docker run --rm -v $(pwd)/$BACKUP_DIR:/backup \
            -v security-system_postgres-data:/data/postgres \
            -v security-system_redis-data:/data/redis \
            alpine tar czf /backup/volumes_backup_$TIMESTAMP.tar.gz /data
        print_message "$GREEN" "Volumes backed up ✓"
    fi
}

# Function to build application
build_application() {
    print_message "$YELLOW" "Building application..."
    
    # Install dependencies
    npm ci
    
    # Run tests
    if [ "$RUN_TESTS" = "true" ]; then
        print_message "$YELLOW" "Running tests..."
        npm run test:run
        print_message "$GREEN" "Tests passed ✓"
    fi
    
    # Build frontend
    npm run build
    print_message "$GREEN" "Frontend built ✓"
    
    # Build Docker images
    docker-compose build --no-cache
    print_message "$GREEN" "Docker images built ✓"
}

# Function to deploy using Docker Compose
deploy_docker_compose() {
    print_message "$YELLOW" "Deploying with Docker Compose..."
    
    # Stop existing containers
    docker-compose down
    
    # Start new containers
    docker-compose up -d
    
    # Wait for services to be healthy
    print_message "$YELLOW" "Waiting for services to be healthy..."
    sleep 10
    
    # Check service health
    docker-compose ps
    
    print_message "$GREEN" "Deployment complete ✓"
}

# Function to deploy to Kubernetes
deploy_kubernetes() {
    print_message "$YELLOW" "Deploying to Kubernetes..."
    
    # Apply Kubernetes manifests
    kubectl apply -f k8s/namespace.yaml
    kubectl apply -f k8s/configmap.yaml
    kubectl apply -f k8s/secrets.yaml
    kubectl apply -f k8s/deployments/
    kubectl apply -f k8s/services/
    kubectl apply -f k8s/ingress.yaml
    
    # Wait for rollout
    kubectl rollout status deployment/frontend -n security-system
    kubectl rollout status deployment/backend -n security-system
    
    print_message "$GREEN" "Kubernetes deployment complete ✓"
}

# Function to run database migrations
run_migrations() {
    print_message "$YELLOW" "Running database migrations..."
    
    # Run migrations
    docker-compose exec backend npm run migrate
    
    # Seed database (if needed)
    if [ "$SEED_DATABASE" = "true" ]; then
        docker-compose exec backend npm run seed
    fi
    
    print_message "$GREEN" "Migrations complete ✓"
}

# Function to perform health checks
health_check() {
    print_message "$YELLOW" "Performing health checks..."
    
    local services=("frontend:3000" "backend:5000" "postgres:5432" "redis:6379")
    
    for service in "${services[@]}"; do
        IFS=':' read -r name port <<< "$service"
        if nc -z localhost $port 2>/dev/null; then
            print_message "$GREEN" "$name is healthy (port $port) ✓"
        else
            print_message "$RED" "$name is not responding (port $port) ✗"
        fi
    done
}

# Function to cleanup old resources
cleanup() {
    print_message "$YELLOW" "Cleaning up old resources..."
    
    # Remove unused Docker images
    docker image prune -f
    
    # Remove old backups (keep last 5)
    if [ -d "$BACKUP_DIR" ]; then
        ls -t $BACKUP_DIR/*.sql 2>/dev/null | tail -n +6 | xargs rm -f
        ls -t $BACKUP_DIR/*.tar.gz 2>/dev/null | tail -n +6 | xargs rm -f
    fi
    
    print_message "$GREEN" "Cleanup complete ✓"
}

# Function to rollback deployment
rollback() {
    print_message "$YELLOW" "Rolling back deployment..."
    
    local backup_file=$1
    
    if [ ! -f "$backup_file" ]; then
        print_message "$RED" "Error: Backup file not found"
        exit 1
    fi
    
    # Restore database
    if [[ $backup_file == *.sql ]]; then
        docker-compose exec -T postgres psql -U $POSTGRES_USER $POSTGRES_DB < $backup_file
        print_message "$GREEN" "Database restored ✓"
    fi
    
    # Restore volumes
    if [[ $backup_file == *.tar.gz ]]; then
        docker run --rm -v $(pwd)/$BACKUP_DIR:/backup \
            -v security-system_postgres-data:/data/postgres \
            -v security-system_redis-data:/data/redis \
            alpine tar xzf /backup/$(basename $backup_file) -C /
        print_message "$GREEN" "Volumes restored ✓"
    fi
    
    # Restart services
    docker-compose restart
    
    print_message "$GREEN" "Rollback complete ✓"
}

# Function to display usage
usage() {
    cat << EOF
Usage: $0 [OPTIONS] COMMAND

Commands:
    deploy      Deploy the application
    rollback    Rollback to a previous deployment
    backup      Create a backup of current deployment
    migrate     Run database migrations
    health      Check service health
    cleanup     Clean up old resources

Options:
    -e, --env ENV           Environment (dev|staging|prod) [default: dev]
    -t, --target TARGET     Deployment target (docker|k8s) [default: docker]
    -b, --backup            Create backup before deployment
    --skip-tests           Skip running tests
    --skip-build           Skip building application
    -h, --help             Show this help message

Examples:
    $0 -e prod deploy
    $0 -e staging -t k8s deploy
    $0 rollback backups/db_backup_20240101_120000.sql

EOF
}

# Main script
main() {
    # Default values
    ENVIRONMENT="dev"
    TARGET="docker"
    CREATE_BACKUP="false"
    RUN_TESTS="true"
    SKIP_BUILD="false"
    
    # Parse arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            -e|--env)
                ENVIRONMENT="$2"
                shift 2
                ;;
            -t|--target)
                TARGET="$2"
                shift 2
                ;;
            -b|--backup)
                CREATE_BACKUP="true"
                shift
                ;;
            --skip-tests)
                RUN_TESTS="false"
                shift
                ;;
            --skip-build)
                SKIP_BUILD="true"
                shift
                ;;
            -h|--help)
                usage
                exit 0
                ;;
            deploy|rollback|backup|migrate|health|cleanup)
                COMMAND="$1"
                shift
                break
                ;;
            *)
                print_message "$RED" "Unknown option: $1"
                usage
                exit 1
                ;;
        esac
    done
    
    # Check if command is provided
    if [ -z "$COMMAND" ]; then
        print_message "$RED" "Error: No command specified"
        usage
        exit 1
    fi
    
    # Print banner
    print_message "$GREEN" "╔════════════════════════════════════════╗"
    print_message "$GREEN" "║  $PROJECT_NAME  ║"
    print_message "$GREEN" "║         Deployment Script              ║"
    print_message "$GREEN" "╚════════════════════════════════════════╝"
    echo ""
    
    # Load environment
    load_environment $ENVIRONMENT
    
    # Execute command
    case $COMMAND in
        deploy)
            check_prerequisites
            
            if [ "$CREATE_BACKUP" = "true" ]; then
                backup_deployment
            fi
            
            if [ "$SKIP_BUILD" = "false" ]; then
                build_application
            fi
            
            if [ "$TARGET" = "docker" ]; then
                deploy_docker_compose
            elif [ "$TARGET" = "k8s" ]; then
                deploy_kubernetes
            fi
            
            run_migrations
            health_check
            cleanup
            
            print_message "$GREEN" "═══════════════════════════════════════"
            print_message "$GREEN" "Deployment successful! 🚀"
            print_message "$GREEN" "Environment: $ENVIRONMENT"
            print_message "$GREEN" "Target: $TARGET"
            print_message "$GREEN" "═══════════════════════════════════════"
            ;;
            
        rollback)
            rollback "$2"
            ;;
            
        backup)
            backup_deployment
            ;;
            
        migrate)
            run_migrations
            ;;
            
        health)
            health_check
            ;;
            
        cleanup)
            cleanup
            ;;
            
        *)
            print_message "$RED" "Unknown command: $COMMAND"
            usage
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
