# Deployment Guide - Math Practice App

## Local Development

### Prerequisites
- Node.js 20+
- npm

### Setup
```bash
# Install dependencies
npm install

# Start development server (port 8514)
npm run dev
```

The app will be available at http://localhost:8514

## Docker Deployment

### Build and Run Locally

```bash
# Build Docker image
docker build -t math-practice .

# Run container
docker run -p 8080:8080 math-practice
```

The app will be available at http://localhost:8080

### Test Locally
```bash
# Test the build
npm run build

# Preview production build
npm run preview
```

## Google Cloud Run Deployment

### Prerequisites
- Google Cloud SDK installed
- Docker installed and running
- Node.js and npm installed
- Project created in Google Cloud Console
- Billing enabled
- Service account `bss-adapter@<project-id>.iam.gserviceaccount.com` with appropriate permissions

### Quick Deploy with PowerShell Script (Recommended)

The `cloud-deploy.ps1` script automates the entire deployment process.

#### Set Environment Variables (Optional)

```powershell
# Optional - defaults will be used if not set
$env:PROJECT_ID = "wine-your-sign"
$env:CLOUD_REGION = "europe-west1"
```

#### Deploy to Cloud Run

```powershell
# Basic deployment
.\cloud-deploy.ps1 math-practice

# With custom region and project
.\cloud-deploy.ps1 math-practice --region us-central1 --project-id my-project

# Automated deployment (no prompts)
.\cloud-deploy.ps1 math-practice --no-wait

# Show help
.\cloud-deploy.ps1 -h
```

The script will:
1. Run `npm run build` to verify the app compiles
2. Build a Docker image for production
3. Push the image to Artifact Registry
4. Deploy or update the Cloud Run service

### Manual Deployment (Alternative)

#### Step 1: Configure Google Cloud

```bash
# Login
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Enable required services
gcloud services enable run.googleapis.com
gcloud services enable artifactregistry.googleapis.com
```

#### Step 2: Build and Push Docker Image

```bash
# Configure Docker for Artifact Registry
gcloud auth configure-docker europe-docker.pkg.dev

# Build image for Google Cloud
docker build -t math-practice --platform linux/amd64 .

# Tag and push to Artifact Registry
docker tag math-practice europe-docker.pkg.dev/YOUR_PROJECT_ID/gcf-artifacts/math-practice
docker push europe-docker.pkg.dev/YOUR_PROJECT_ID/gcf-artifacts/math-practice
```

#### Step 3: Deploy to Cloud Run

```bash
# Deploy to Cloud Run
gcloud run deploy math-practice \
  --image europe-docker.pkg.dev/YOUR_PROJECT_ID/gcf-artifacts/math-practice \
  --region europe-west1 \
  --port 8080 \
  --cpu 1 \
  --memory 512Mi \
  --allow-unauthenticated \
  --service-account bss-adapter@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

### Step 4: Set Up Custom Domain (Optional)

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service math-practice \
  --domain math.example.com \
  --region europe-west1
```

## Monitoring & Logging

### View Logs
```bash
gcloud run logs read math-practice --region europe-west1
```

### View Metrics
Visit Google Cloud Console > Cloud Run > math-practice > Metrics

## Rollback

```bash
# List revisions
gcloud run revisions list --service math-practice --region europe-west1

# Rollback to previous revision
gcloud run services update-traffic math-practice \
  --to-revisions REVISION_NAME=100 \
  --region europe-west1
```

## Health Checks

The app includes a health check endpoint at `/health` that nginx responds to.

Cloud Run automatically uses this for health monitoring.

## Cost Optimization

1. **Enable CPU allocation**: Only allocate CPU during request processing
   ```bash
   gcloud run services update math-practice \
     --cpu-throttling \
     --region europe-west1
   ```

2. **Set memory limits**: App uses 512Mi (minimum for gen2 execution environment)
   ```bash
   gcloud run services update math-practice \
     --memory 512Mi \
     --region europe-west1
   ```

3. **Configure autoscaling**: Set min/max instances
   ```bash
   gcloud run services update math-practice \
     --min-instances 0 \
     --max-instances 10 \
     --region europe-west1
   ```

## Troubleshooting

### Build fails
- Check Node version (must be 20+)
- Verify all dependencies are in package.json
- Check TypeScript errors with `npm run typecheck`
- Run `npm run lint` to check for linting issues

### Container won't start
- Check logs: `docker logs <container_id>`
- Verify nginx config: `docker exec <container_id> nginx -t`
- Check port mapping (should be 8080)

### Cloud Run deployment fails
- Verify service account permissions
- Check region availability
- Verify image exists in Artifact Registry
- Check memory limits (256Mi should be sufficient)

## Differences from Front-End Deployment

The Math Practice app is simpler than the Wine Your Sign frontend:

1. **No Environment Variables**: Pure client-side app, no API integration
2. **No Runtime Config**: No `config.js` generation needed
3. **Same Memory**: Uses 512Mi (minimum for gen2 execution environment)
4. **Simpler nginx.conf**: No www redirect or config.js caching rules
5. **Simpler Entrypoint**: Just starts nginx, no environment variable processing

## Security Checklist

- [x] HTTPS enabled (Cloud Run provides this)
- [x] Security headers enabled (nginx.conf)
- [x] No sensitive data in client code
- [x] Rate limiting on Cloud Run
- [ ] Content Security Policy configured (optional enhancement)

## Performance Optimization

1. **CDN**: Use Google Cloud CDN
2. **Image optimization**: App uses minimal images
3. **Code splitting**: Already enabled with Vite
4. **Caching**: Configured in nginx.conf
   - Static assets cached for 1 year
   - index.html never cached
   - JS/CSS assets in /assets/ cached for 1 year
5. **Monitoring**: Set up Cloud Monitoring alerts

## CI/CD with GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Math Practice to Google Cloud Run

on:
  push:
    branches: [ main ]
    paths:
      - 'math/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./math

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run typecheck

      - name: Setup Cloud SDK
        uses: google-github-actions/setup-gcloud@v1
        with:
          project_id: ${{ secrets.GCP_PROJECT_ID }}
          service_account_key: ${{ secrets.GCP_SA_KEY }}

      - name: Configure Docker
        run: gcloud auth configure-docker europe-docker.pkg.dev

      - name: Build and Push
        run: |
          docker build -t europe-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/gcf-artifacts/math-practice --platform linux/amd64 .
          docker push europe-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/gcf-artifacts/math-practice

      - name: Deploy to Cloud Run
        run: |
          gcloud run deploy math-practice \
            --image europe-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/gcf-artifacts/math-practice \
            --region europe-west1 \
            --port 8080 \
            --cpu 1 \
            --memory 512Mi \
            --allow-unauthenticated \
            --service-account bss-adapter@${{ secrets.GCP_PROJECT_ID }}.iam.gserviceaccount.com
```
