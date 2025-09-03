# AI-Enhanced Security Management System - Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Getting Started](#getting-started)
4. [Core Features](#core-features)
5. [API Reference](#api-reference)
6. [Services](#services)
7. [Components](#components)
8. [Configuration](#configuration)
9. [Security](#security)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)

---

## System Overview

The AI-Enhanced Security Management System is an enterprise-grade application designed for comprehensive security management in correctional facilities and high-security environments.

### Key Features
- **Real-time Monitoring**: Live surveillance and alert systems
- **Incident Management**: Complete incident tracking and resolution
- **Visitor Management**: Comprehensive visitor registration and tracking
- **Inmate Tracking**: Full inmate management and movement tracking
- **AI Assistant**: Intelligent assistant for security operations
- **Advanced Analytics**: Comprehensive reporting and analytics

### Technology Stack
- **Frontend**: React 18, TypeScript, Vite
- **UI Framework**: Shadcn/UI, Tailwind CSS
- **State Management**: Zustand with Immer
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Monitoring**: Custom monitoring and logging services
- **Notifications**: Multi-channel notification system

---

## Architecture

### System Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
├─────────────────────────────────────────────────────────────┤
│                     Service Layer                            │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐ │
│  │   Auth   │   API    │ Monitor  │ Notify   │ Report   │ │
│  │ Service  │ Service  │ Service  │ Service  │ Service  │ │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    State Management (Zustand)                │
├─────────────────────────────────────────────────────────────┤
│                      Backend (Supabase)                      │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐ │
│  │PostgreSQL│   Auth   │ Realtime │ Storage  │Functions │ │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Directory Structure
```
src/
├── components/        # Reusable UI components
│   ├── forms/        # Form components
│   ├── tables/       # Data table components
│   └── ui/           # Base UI components
├── contexts/         # React contexts
├── hooks/            # Custom React hooks
├── pages/            # Page components
├── services/         # Business logic services
├── store/            # State management
├── styles/           # Global styles
├── types/            # TypeScript definitions
└── utils/            # Utility functions
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Supabase account
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd AI-Enhanced-Security-Management-System
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create a `.env` file:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=your-api-url
VITE_ENVIRONMENT=development
```

4. **Start development server**
```bash
npm run dev
```

5. **Build for production**
```bash
npm run build
```

### Default Credentials
- **Admin**: admin@security.com / Admin123!
- **Officer**: officer@security.com / Officer123!
- **Guard**: guard@security.com / Guard123!

---

## Core Features

### 1. Authentication & Authorization

#### RBAC System
The system implements Role-Based Access Control with 8 roles:
- **Super Admin**: Full system access
- **Admin**: Administrative functions
- **Security Chief**: Security operations management
- **Officer**: Operational access
- **Guard**: Basic operational access
- **Staff**: Limited access
- **Visitor**: Visitor-specific access
- **Read-Only**: View-only access

#### Permissions
30+ granular permissions across modules:
- System permissions
- User management
- Inmate management
- Incident management
- Visitor management
- Cell management
- Surveillance
- Reports
- AI features

### 2. Dashboard System

#### Admin Dashboard
- System metrics and KPIs
- Resource utilization
- Security overview
- Performance metrics
- System health monitoring
- Audit logs

#### Operational Dashboard
- Real-time alerts
- Active incidents
- Visitor queue
- Cell occupancy
- Staff assignments

### 3. Incident Management

#### Features
- Incident reporting
- Real-time tracking
- Evidence management
- Action tracking
- Resolution workflow
- Audit trail

#### Incident Types
- Fights
- Contraband
- Escape attempts
- Medical emergencies
- Property damage
- Security breaches

### 4. Visitor Management

#### Capabilities
- Visitor registration
- Background checks
- Visit scheduling
- Real-time tracking
- Visit history
- Blacklist management

### 5. Surveillance System

#### Features
- Live camera feeds
- Motion detection
- Alert generation
- Recording management
- PTZ control
- Multi-view layouts

---

## API Reference

### Authentication Endpoints

#### Login
```typescript
POST /api/auth/login
Body: {
  email: string;
  password: string;
  rememberMe?: boolean;
}
Response: {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}
```

#### Refresh Token
```typescript
POST /api/auth/refresh
Headers: {
  Authorization: Bearer <refresh-token>
}
Response: {
  token: string;
  refreshToken: string;
  expiresIn: number;
}
```

### Data Endpoints

#### Get Incidents
```typescript
GET /api/incidents
Query: {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}
Response: {
  data: Incident[];
  total: number;
  page: number;
  totalPages: number;
}
```

#### Create Incident
```typescript
POST /api/incidents
Body: Incident
Response: Incident
```

---

## Services

### 1. Authentication Service
```typescript
import authService from '@/services/auth.service';

// Login
const response = await authService.login(credentials);

// Check permissions
const hasAccess = authService.hasPermission(PermissionType.USER_CREATE);

// Get current user
const user = authService.getCurrentUser();
```

### 2. API Service
```typescript
import apiService from '@/services/api.service';

// GET request
const response = await apiService.get('/api/users');

// POST with retry
const response = await apiService.post('/api/incidents', data, {
  retries: 3,
  timeout: 10000
});

// Batch requests
const responses = await apiService.batch([
  { endpoint: '/api/users', method: 'GET' },
  { endpoint: '/api/incidents', method: 'GET' }
]);
```

### 3. Monitoring Service
```typescript
import monitoringService from '@/services/monitoring.service';

// Log events
monitoringService.info('User logged in', { userId: user.id });
monitoringService.error('API call failed', { endpoint, error });

// Track performance
await monitoringService.measureAsyncPerformance('api-call', async () => {
  return await apiService.get('/api/data');
});

// Audit logging
await monitoringService.logAudit(
  'UPDATE',
  'user',
  userId,
  { before: oldData, after: newData }
);
```

### 4. Notification Service
```typescript
import notificationService from '@/services/notification.service';

// Send notification
await notificationService.send(userId, {
  type: NotificationType.INFO,
  channel: NotificationChannel.IN_APP,
  priority: NotificationPriority.HIGH,
  title: 'New Incident',
  message: 'A new incident has been reported'
});

// Broadcast
await notificationService.broadcast({
  type: NotificationType.ALERT,
  channel: NotificationChannel.IN_APP,
  priority: NotificationPriority.CRITICAL,
  title: 'Emergency',
  message: 'Emergency lockdown initiated'
});
```

### 5. Reporting Service
```typescript
import reportingService from '@/services/reporting.service';

// Generate report
const report = await reportingService.generateReport(
  reportId,
  parameters,
  ReportFormat.PDF
);

// Schedule report
await reportingService.createReport({
  name: 'Daily Security Report',
  type: ReportType.SECURITY,
  schedule: {
    frequency: ReportFrequency.DAILY,
    time: '08:00',
    enabled: true
  }
});
```

### 6. Configuration Service
```typescript
import configService from '@/services/config.service';

// Get configuration
const apiUrl = configService.get('api_url');
const maxUploadSize = configService.get('max_upload_size', 10485760);

// Set configuration
configService.set('log_level', 'debug');

// Feature flags
if (configService.isFeatureEnabled('new_dashboard')) {
  // Show new dashboard
}

// Environment check
if (configService.isProduction()) {
  // Production-specific code
}
```

---

## Components

### Data Table
```tsx
import { DataTable } from '@/components/tables/DataTable';

<DataTable
  data={incidents}
  columns={[
    {
      id: 'id',
      header: 'ID',
      accessor: 'incidentNumber',
      sortable: true,
      filterable: true
    },
    {
      id: 'type',
      header: 'Type',
      accessor: 'type',
      filterType: 'select',
      filterOptions: incidentTypes
    }
  ]}
  pagination={true}
  pageSize={25}
  exportable={true}
  selectable={true}
  onSelectionChange={handleSelection}
/>
```

### Dynamic Form
```tsx
import { DynamicField } from '@/components/forms/DynamicField';

<DynamicField
  field={{
    id: 'email',
    name: 'email',
    label: 'Email Address',
    type: FieldType.EMAIL,
    required: true,
    validation: [
      {
        type: ValidationRuleType.EMAIL,
        message: 'Invalid email address'
      }
    ]
  }}
  value={formData.email}
  onChange={(value) => setFormData({ ...formData, email: value })}
  error={errors.email}
/>
```

---

## Configuration

### Environment Variables
```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# API
VITE_API_URL=https://api.yourdomain.com

# Environment
VITE_ENVIRONMENT=development|staging|production

# Features
VITE_ENABLE_AI=true
VITE_ENABLE_VIDEO_CALLS=true
VITE_ENABLE_BIOMETRICS=false
```

### Feature Flags
Feature flags can be configured in the Configuration Service:
```typescript
{
  id: 'feature_name',
  name: 'Feature Name',
  type: FeatureFlagType.BOOLEAN,
  value: true,
  enabled: true,
  environments: [Environment.DEVELOPMENT, Environment.STAGING],
  rules: [
    {
      type: 'role',
      condition: 'admin',
      value: true,
      priority: 1
    }
  ]
}
```

---

## Security

### Security Features
1. **Authentication**
   - JWT-based authentication
   - Refresh token rotation
   - Session management
   - 2FA support (configurable)

2. **Authorization**
   - Role-based access control
   - Granular permissions
   - Resource-level access control
   - API endpoint protection

3. **Data Protection**
   - Encrypted sensitive data
   - Secure API communication
   - XSS protection
   - CSRF protection

4. **Audit & Compliance**
   - Comprehensive audit logging
   - User action tracking
   - Data change history
   - Compliance reporting

### Security Best Practices
1. Always use HTTPS in production
2. Implement rate limiting
3. Regular security audits
4. Keep dependencies updated
5. Use environment variables for secrets
6. Implement proper CORS policies
7. Regular backup procedures

---

## Deployment

### Production Build
```bash
# Install dependencies
npm install --production

# Build application
npm run build

# Output will be in dist/ directory
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

### Environment-Specific Configurations
- **Development**: Full logging, debug mode, mock data
- **Staging**: Production-like, test integrations
- **Production**: Optimized, minimal logging, real data

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] CDN configured for assets
- [ ] Monitoring alerts set up
- [ ] Backup procedures in place
- [ ] Load balancer configured
- [ ] Security headers configured

---

## Troubleshooting

### Common Issues

#### Authentication Issues
**Problem**: Users cannot log in
**Solution**: 
1. Check Supabase connection
2. Verify JWT secret configuration
3. Check user permissions in database

#### Performance Issues
**Problem**: Slow page loads
**Solution**:
1. Enable caching in API service
2. Implement pagination for large datasets
3. Use virtual scrolling for tables
4. Optimize bundle size

#### Real-time Updates Not Working
**Problem**: Notifications/alerts not appearing
**Solution**:
1. Check WebSocket connection
2. Verify Supabase Realtime is enabled
3. Check browser console for errors

### Debug Mode
Enable debug mode for detailed logging:
```typescript
configService.set('log_level', 'debug');
monitoringService.debug('Debug message', { data });
```

### Support
For additional support:
- Check GitHub Issues
- Review API documentation
- Contact development team
- Check system status page

---

## License

Copyright © 2024 AI-Enhanced Security Management System. All rights reserved.

---

## Appendix

### Type Definitions
See `/src/types/` for complete TypeScript definitions

### API Endpoints
Complete API documentation available at `/api/docs`

### Component Storybook
Run `npm run storybook` for component documentation

### Contributing
Please read CONTRIBUTING.md for contribution guidelines
