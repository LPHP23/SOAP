#!/bin/bash
# scripts/docker-start.sh
# Quick start script for Docker Compose with microservices

set -e

echo "TH Sport Microservices - Docker Quick Start"
echo "=============================================="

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

# Create .env from .env.example if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo ".env file created. Please review and update sensitive values."
fi

# Build images
echo ""
echo "Building Docker images..."
docker-compose build --no-cache

# Start services
echo ""
echo "Starting Docker services..."
docker-compose up -d

echo ""
echo "Waiting for services to be healthy..."
sleep 10

# Health checks
echo ""
echo "Service Status:"
echo "=============================================="

# Check API Gateway
if curl -s http://localhost:3000/health > /dev/null; then
    echo "API Gateway (Customer BFF) - http://localhost:3000"
else
    echo "API Gateway - Not responding"
fi

# Check Admin BFF
if curl -s http://localhost:3100/health > /dev/null; then
    echo "Admin BFF - http://localhost:3100"
else
    echo "Admin BFF - Not responding"
fi

# Check Frontend
if curl -s http://localhost:5173 > /dev/null; then
    echo "Frontend - http://localhost:5173"
else
    echo "Frontend - Not responding"
fi

# Check MongoDB
if curl -s http://localhost:27017 > /dev/null 2>&1; then
    echo "MongoDB - mongodb://localhost:27017"
else
    echo "MongoDB - Not responding"
fi

echo ""
echo "Microservices started successfully!"
echo "=============================================="
echo ""
echo "Service URLs:"
echo "  Frontend: http://localhost:5173"
echo "  API Gateway: http://localhost:3000"
echo "  Admin BFF: http://localhost:3100"
echo "  MongoDB: mongodb://localhost:27017"
echo ""
echo "Microservice Ports:"
echo "  Identity Service: http://localhost:3001"
echo "  Catalog Service: http://localhost:3002"
echo "  Cart Service: http://localhost:3003"
echo "  Order Service: http://localhost:3004"
echo "  Inventory Service: http://localhost:3005"
echo "  Marketing Service: http://localhost:3006"
echo "  Feedback Service: http://localhost:3007"
echo ""
echo "To stop services: docker-compose down"
echo "To view logs: docker-compose logs -f [service-name]"
echo ""
