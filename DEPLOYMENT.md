# Production Deployment Guide - Maharashtra Prison Management System

## 🚀 Deployment Overview

This guide provides comprehensive instructions for deploying the Maharashtra Prison Management System to production environments.

## 📋 Pre-Deployment Checklist

### Environment Setup
- [ ] Node.js 16+ installed
- [ ] PostgreSQL/Supabase database configured
- [ ] SSL certificates obtained
- [ ] Domain name configured
- [ ] Backup strategy implemented
- [ ] Monitoring tools setup
- [ ] Load balancer configured (if applicable)

### Security Checklist
- [ ] Environment variables secured
- [ ] API keys rotated
- [ ] CORS policies configured
- [ ] Rate limiting implemented
- [ ] WAF (Web Application Firewall) configured
- [ ] DDoS protection enabled
- [ ] Security headers configured

## 🔧 Configuration

### 1. Environment Variables

Create a `.env.production` file:

```env
# Application
NODE_ENV=production
VITE_APP_URL=https://prison.maharashtra.gov.in

# Database
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
DATABASE_URL=postgresql://user:password@host:5432/prison_db

# API
VITE_API_URL=https://api.prison.maharashtra.gov.in
API_KEY=your-secure-api-key

# Authentication
JWT_SECRET=your-jwt-secret
SESSION_SECRET=your-session-secret

# Notification Services
SMS_API_KEY=your-twilio-api-key
SMS_API_SECRET=your-twilio-api-secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=notifications@maharashtra-prison.gov.in
EMAIL_PASS=your-email-password

# Biometric Services
BIOMETRIC_API_URL=https://biometric.maharashtra.gov.in
BIOMETRIC_API_KEY=your-biometric-api-key

# Video Calling
WEBRTC_SERVER_URL=wss://rtc.prison.maharashtra.gov.in
TURN_SERVER_URL=turn:turn.prison.maharashtra.gov.in
TURN_USERNAME=your-turn-username
TURN_PASSWORD=your-turn-password

# Analytics
ANALYTICS_ID=G-XXXXXXXXXX
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx

# Storage
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_REGION=ap-south-1
S3_BUCKET=maharashtra-prison-files
```

### 2. Build Configuration

Update `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Maharashtra Prison Management System',
        short_name: 'MPMS',
        theme_color: '#1e40af',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/'
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.prison\.maharashtra\.gov\.in\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 24 hours
              }
            }
          }
        ]
      }
    })
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          charts: ['recharts', 'react-chartjs-2'],
          utils: ['date-fns', 'zod', 'react-hook-form']
        }
      }
    }
  }
});
```

## 🌐 Deployment Options

### Option 1: Traditional Server (Ubuntu/CentOS)

```bash
# 1. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Install PM2
sudo npm install -g pm2

# 3. Clone repository
git clone https://github.com/maharashtra-prison/mpms.git
cd mpms

# 4. Install dependencies
npm ci --production

# 5. Build application
npm run build

# 6. Install nginx
sudo apt-get install nginx

# 7. Configure nginx
sudo nano /etc/nginx/sites-available/mpms
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name prison.maharashtra.gov.in;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name prison.maharashtra.gov.in;

    ssl_certificate /etc/ssl/certs/prison.maharashtra.gov.in.crt;
    ssl_certificate_key /etc/ssl/private/prison.maharashtra.gov.in.key;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    root /var/www/mpms/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

```bash
# 8. Enable site and restart nginx
sudo ln -s /etc/nginx/sites-available/mpms /etc/nginx/sites-enabled/
sudo systemctl restart nginx

# 9. Start application with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### Option 2: Docker Deployment

Create `Dockerfile`:
```dockerfile
# Build stage
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NODE_ENV=production
    volumes:
      - ./ssl:/etc/nginx/ssl
      - ./logs:/var/log/nginx
    networks:
      - prison-network

  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: prison_db
      POSTGRES_USER: prison_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - prison-network

  redis:
    image: redis:alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    networks:
      - prison-network

volumes:
  postgres_data:

networks:
  prison-network:
    driver: bridge
```

Deploy with Docker:
```bash
docker-compose up -d
```

### Option 3: Kubernetes Deployment

Create `k8s-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mpms-deployment
  namespace: prison-system
spec:
  replicas: 3
  selector:
    matchLabels:
      app: mpms
  template:
    metadata:
      labels:
        app: mpms
    spec:
      containers:
      - name: mpms
        image: maharashtra-prison/mpms:latest
        ports:
        - containerPort: 80
        env:
        - name: NODE_ENV
          value: "production"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: mpms-service
  namespace: prison-system
spec:
  selector:
    app: mpms
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
  type: LoadBalancer
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: mpms-ingress
  namespace: prison-system
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - prison.maharashtra.gov.in
    secretName: mpms-tls
  rules:
  - host: prison.maharashtra.gov.in
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: mpms-service
            port:
              number: 80
```

Deploy to Kubernetes:
```bash
kubectl apply -f k8s-deployment.yaml
```

### Option 4: Cloud Platform Deployment

#### AWS Deployment
```bash
# Using AWS Amplify
amplify init
amplify add hosting
amplify publish
```

#### Azure Deployment
```bash
# Using Azure Static Web Apps
az staticwebapp create \
  --name mpms \
  --resource-group prison-rg \
  --source https://github.com/maharashtra-prison/mpms \
  --location "centralindia" \
  --branch main \
  --app-location "/" \
  --output-location "dist"
```

#### Google Cloud Platform
```bash
# Using App Engine
gcloud app create --region=asia-south1
gcloud app deploy
```

## 📊 Monitoring & Logging

### 1. Application Monitoring

Install monitoring tools:
```bash
npm install @sentry/react winston
```

Configure Sentry:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: "production",
  tracesSampleRate: 0.1,
});
```

### 2. Server Monitoring

```bash
# Install monitoring agents
curl -sSL https://repos.insights.digitalocean.com/install.sh | sudo bash

# Configure alerts
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
```

### 3. Database Monitoring

```sql
-- Create monitoring user
CREATE USER monitor WITH PASSWORD 'monitor_password';
GRANT pg_monitor TO monitor;

-- Enable pg_stat_statements
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build application
        run: npm run build
        env:
          NODE_ENV: production
          
      - name: Deploy to server
        uses: appleboy/scp-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          source: "dist/*"
          target: "/var/www/mpms"
          
      - name: Restart application
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/mpms
            pm2 restart mpms
```

## 🔐 Security Hardening

### 1. SSL/TLS Configuration
```bash
# Generate SSL certificate with Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d prison.maharashtra.gov.in
```

### 2. Firewall Configuration
```bash
# Configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 3. Database Security
```sql
-- Restrict database access
ALTER USER prison_user WITH CONNECTION LIMIT 20;
ALTER DATABASE prison_db SET log_statement = 'all';
```

## 🔄 Backup & Recovery

### Automated Backups
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"

# Database backup
pg_dump -U prison_user prison_db > $BACKUP_DIR/db_$DATE.sql

# Application files backup
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /var/www/mpms

# Upload to S3
aws s3 cp $BACKUP_DIR/db_$DATE.sql s3://prison-backups/
aws s3 cp $BACKUP_DIR/app_$DATE.tar.gz s3://prison-backups/

# Clean old backups
find $BACKUP_DIR -type f -mtime +30 -delete
```

Add to crontab:
```bash
0 2 * * * /scripts/backup.sh
```

## 📈 Performance Optimization

### 1. Enable Caching
```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 2. Enable CDN
```javascript
// Configure CDN for static assets
const CDN_URL = 'https://cdn.prison.maharashtra.gov.in';
```

### 3. Database Optimization
```sql
-- Create indexes
CREATE INDEX idx_inmates_status ON inmates(status);
CREATE INDEX idx_incidents_date ON incidents(created_at);
CREATE INDEX idx_visitors_date ON visitors(visit_date);
```

## 🚨 Troubleshooting

### Common Issues

1. **Application won't start**
```bash
# Check logs
pm2 logs mpms
journalctl -u nginx -f
```

2. **Database connection issues**
```bash
# Test connection
psql -h localhost -U prison_user -d prison_db
```

3. **SSL certificate issues**
```bash
# Renew certificate
sudo certbot renew --dry-run
```

## 📞 Support Contacts

- **DevOps Team**: devops@maharashtra-prison.gov.in
- **Emergency Hotline**: +91-22-XXXX-XXXX
- **Slack Channel**: #prison-system-support

---

**Last Updated**: August 2024
**Version**: 2.0.0
