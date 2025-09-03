# Deploying to Vercel

This guide walks you through deploying the AI-Enhanced Security Management System to Vercel.

## Prerequisites

- A [Vercel account](https://vercel.com/signup)
- [Vercel CLI](https://vercel.com/cli) installed (optional)
- Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Options

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push your code to a Git repository**
   ```bash
   git add .
   git commit -m "Prepare for Vercel deployment"
   git push origin main
   ```

2. **Import project to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New..." → "Project"
   - Import your Git repository
   - Vercel will auto-detect Vite configuration

3. **Configure environment variables**
   - In the project settings, go to "Environment Variables"
   - Add the following variables:
   ```
   VITE_API_URL=https://your-backend-api.com
   VITE_WS_URL=wss://your-websocket-server.com
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy your application

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   # Deploy to preview
   vercel

   # Deploy to production
   vercel --prod
   ```

4. **Set environment variables**
   ```bash
   vercel env add VITE_API_URL
   vercel env add VITE_WS_URL
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   ```

### Option 3: Deploy with GitHub Integration

1. **Connect GitHub to Vercel**
   - Go to Vercel Dashboard
   - Click "Import Project"
   - Select "Import Git Repository"
   - Authorize GitHub access

2. **Configure automatic deployments**
   - Every push to `main` → Production deployment
   - Every push to other branches → Preview deployment
   - Pull requests → Preview deployment with comment

## Environment Variables Configuration

### Required Variables
```env
# API Configuration
VITE_API_URL=https://api.your-domain.com
VITE_WS_URL=wss://ws.your-domain.com

# Supabase Configuration (if using)
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

# Feature Flags
VITE_ENABLE_AI_ASSISTANT=true
VITE_ENABLE_VIDEO_CALLS=true
VITE_ENABLE_ADVANCED_ANALYTICS=true
VITE_ENABLE_REAL_TIME_SYNC=true
```

### Setting Environment Variables

1. **Via Dashboard**
   - Navigate to Project Settings → Environment Variables
   - Add each variable with its value
   - Select environments (Production, Preview, Development)

2. **Via CLI**
   ```bash
   # Add a single variable
   vercel env add VITE_API_URL

   # Add from .env file
   vercel env pull .env.local
   ```

## Post-Deployment Configuration

### 1. Custom Domain
```bash
# Add custom domain
vercel domains add your-domain.com

# Or via dashboard
# Project Settings → Domains → Add Domain
```

### 2. Configure Security Headers
Already configured in `vercel.json`:
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection
- Referrer-Policy
- Permissions-Policy

### 3. Enable Analytics
```bash
# Enable Vercel Analytics
vercel analytics enable

# Enable Web Vitals
vercel vitals enable
```

### 4. Set up Monitoring
- Vercel automatically monitors:
  - Build times
  - Function execution
  - Error rates
  - Performance metrics

## Production Optimizations

### 1. Edge Functions (Optional)
Create `api/edge-function.ts`:
```typescript
export const config = {
  runtime: 'edge',
};

export default function handler(request: Request) {
  return new Response('Hello from Edge!');
}
```

### 2. Image Optimization
```jsx
// Use next/image for automatic optimization
import Image from 'next/image';

<Image
  src="/hero-image.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority
/>
```

### 3. Caching Strategy
Configured in `vercel.json`:
- Static assets: 1 year cache
- API responses: Configure per endpoint
- HTML: No cache for SPA

## Deployment Checklist

- [ ] All environment variables configured
- [ ] Build succeeds locally (`npm run build`)
- [ ] Tests pass (`npm test`)
- [ ] API endpoints configured
- [ ] WebSocket connection tested
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Analytics enabled
- [ ] Error tracking configured

## Troubleshooting

### Build Fails
```bash
# Check build logs
vercel logs

# Test build locally
npm run build

# Clear cache and retry
vercel --force
```

### Environment Variables Not Working
- Ensure variables start with `VITE_` for Vite
- Redeploy after adding variables
- Check variable names match exactly

### 404 Errors on Routes
- Verify `rewrites` in `vercel.json`
- Ensure SPA routing is configured

### API Connection Issues
- Check CORS configuration
- Verify API URL includes protocol (https://)
- Test API endpoints independently

## Rollback Deployment

### Via Dashboard
1. Go to Deployments tab
2. Find previous stable deployment
3. Click "..." → "Promote to Production"

### Via CLI
```bash
# List deployments
vercel ls

# Rollback to specific deployment
vercel rollback <deployment-url>
```

## Monitoring & Logs

### View Logs
```bash
# Function logs
vercel logs

# Build logs
vercel logs --type=build

# Filter by time
vercel logs --since=1h
```

### Performance Monitoring
- Real User Monitoring (RUM)
- Core Web Vitals tracking
- Function execution metrics
- Error tracking

## Cost Optimization

### Free Tier Limits
- 100GB bandwidth/month
- 100GB-hrs function execution
- Unlimited deployments

### Optimization Tips
1. Enable static caching
2. Optimize images
3. Minimize function cold starts
4. Use CDN for assets
5. Implement proper error boundaries

## Support & Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)
- [Community Forum](https://github.com/vercel/vercel/discussions)
- [Status Page](https://vercel-status.com)

## Quick Commands Reference

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod

# List deployments
vercel ls

# View logs
vercel logs

# Add environment variable
vercel env add KEY_NAME

# Link to existing project
vercel link

# Remove deployment
vercel remove <deployment-url>

# Get deployment info
vercel inspect <deployment-url>
```

## Example Deployment Script

```json
// package.json
{
  "scripts": {
    "deploy": "vercel",
    "deploy:prod": "vercel --prod",
    "deploy:preview": "vercel --no-prod"
  }
}
```

---

Your application is now ready to be deployed on Vercel! 🚀
