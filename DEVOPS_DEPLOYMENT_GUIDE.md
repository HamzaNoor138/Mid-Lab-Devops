## Portfolio Creator - DevOps Deployment Guide

### Project Overview
Full‑stack application with Node.js/Express backend and React (Vite) frontend. Includes Docker, Docker Compose, and Kubernetes deployment guidance.

---

### Local Development Setup

#### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (or any reachable MongoDB)
- Git

#### Frontend Setup (Vite)
```bash
cd Frontend
npm install
npm run dev
# Runs at http://localhost:5173
```

Development API base URL (used only in development): set `VITE_API_URL` if your backend is not on the default.

```bash
# Frontend/.env (optional for dev)
VITE_API_URL=http://localhost:5000/api
```

#### Backend Setup (Express)
```bash
cd Backend
npm install
```

Create `.env` in `Backend`:
```bash
# Required
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

# CORS
CLIENT_URL=http://localhost:5173
# or allow multiple origins (comma-separated)
# CLIENT_URLS=http://localhost:5173,http://localhost:5174

# Optional integrations
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NETLIFY_TOKEN=your_netlify_personal_access_token
```

Start the backend:
```bash
npm start
# or
npx nodemon server.js
# Backend runs at http://localhost:5000 (recommended via .env)
```

---

### Alternative: Docker Compose for Local Dev
```bash
# From repo root
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop services
docker-compose down

# Logs
docker-compose logs -f
```
This starts a single container serving:
- Backend API on port 5000 (exposed at host port 80 → proxy and API available at http://localhost)
- Frontend static assets via Nginx (same container)

---

### 1) Dockerization & Local Deployment

#### Step 1: Verify locally
- Frontend: http://localhost:5173
- Backend:  http://localhost:5000

#### Step 2: Build separate images (optional; project also supports a single combined image at repo root)

Backend Dockerfile: `Backend/Dockerfile` (exposes 5000; healthcheck queries `/api/auth/check-auth`)

Frontend Dockerfile: `Frontend/Dockerfile` (Nginx on port 80; proxies `/api` to backend for local Docker via `host.docker.internal:5000`)

#### Step 3: Build Docker Images
```bash
# Backend
cd Backend
docker build -t portfolio-backend:latest .

# Frontend
cd ../Frontend
docker build -t portfolio-frontend:latest .

# Run backend container
docker run -d -p 5000:5000 --env-file ../Backend/.env --name portfolio-backend portfolio-backend:latest

# Run frontend container
docker run -d -p 8080:80 --name portfolio-frontend portfolio-frontend:latest

# Verify
curl -I http://localhost:8080
curl -I http://localhost:5000/api/auth/check-auth
```

#### Step 4: Push to Docker Hub (username: hamza559)
```bash
docker login

# Tag and push backend
docker tag portfolio-backend:latest hamza559/portfolio-backend:latest
docker push hamza559/portfolio-backend:latest

# Tag and push frontend
docker tag portfolio-frontend:latest hamza559/portfolio-frontend:latest
docker push hamza559/portfolio-frontend:latest
```

Note: You can also build and use the single combined image from the repo root `Dockerfile`:
```bash
# From repo root (builds frontend and backend together)
docker build -t hamza559/portfolio-app:latest .
docker push hamza559/portfolio-app:latest
```

---

### 2) Azure Kubernetes Service (AKS) Deployment

#### Prerequisites
- Azure CLI installed and logged in
- Docker Hub account with images pushed (`hamza559/...`)

#### Step 1: Azure CLI login
```bash
az login
```

#### Step 2: Create Resource Group
```bash
az group create --name portfolio-rg --location eastus
```

#### Step 3: Create AKS Cluster
```bash
az aks create \
  --resource-group portfolio-rg \
  --name portfolio-aks \
  --node-count 1 \
  --enable-addons monitoring \
  --generate-ssh-keys

az aks get-credentials --resource-group portfolio-rg --name portfolio-aks
```

#### Step 4: Deploy to AKS (separate FE/BE)

Backend:
```bash
kubectl create deployment portfolio-backend --image=hamza559/portfolio-backend:latest

# Use backend env vars exactly as in your Backend/.env
kubectl set env deployment/portfolio-backend \
  PORT=5000 \
  MONGODB_URI="your_mongodb_connection_string" \
  JWT_SECRET="your_secure_jwt_secret" \
  CLIENT_URL=http://localhost:5173 \
  CLOUDINARY_CLOUD_NAME="your_cloud_name" \
  CLOUDINARY_API_KEY="your_cloudinary_key" \
  CLOUDINARY_API_SECRET="your_cloudinary_secret" \
  SUPABASE_URL="your_supabase_url" \
  SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key" \
  NETLIFY_TOKEN="your_netlify_personal_access_token"

# Expose backend (internal for frontend to consume) or public if you prefer
kubectl expose deployment portfolio-backend --name=portfolio-backend --port=80 --target-port=5000 --type=LoadBalancer
```

Frontend:
```bash
kubectl create deployment portfolio-frontend \
  --image=hamza559/portfolio-frontend:latest

# Expose frontend publicly
kubectl expose deployment portfolio-frontend \
  --name=portfolio-frontend \
  --port=80 --target-port=80 \
  --type=LoadBalancer
```

Check status:
```bash
kubectl get deployments
kubectl get services
kubectl get services portfolio-frontend --watch
```

Important note about frontend → backend communication in Kubernetes:
- The shipped Nginx config proxies `/api` to `host.docker.internal:5000`, which is NOT valid in Kubernetes.
- Options:
  1) Rebuild frontend image with Nginx proxy pointing to the backend service DNS: `proxy_pass http://portfolio-backend:5000/api/`.
  2) Alternatively, build the frontend with a direct API base URL and let the browser call the backend Service external IP. For Vite dev builds, set `VITE_API_URL=http://<BACKEND-EXTERNAL-IP>:5000/api` before building and pushing a new image.

Example: Update existing deployments
```bash
# Update images
kubectl set image deployment/portfolio-frontend portfolio-frontend=hamza559/portfolio-frontend:latest
kubectl set image deployment/portfolio-backend portfolio-backend=hamza559/portfolio-backend:latest

# Restart to pick changes
kubectl rollout restart deployment portfolio-frontend
kubectl rollout restart deployment portfolio-backend

kubectl rollout status deployment/portfolio-frontend
kubectl rollout status deployment/portfolio-backend
```

To expose backend publicly (optional):
```bash
kubectl patch service portfolio-backend -p '{"spec": {"type": "LoadBalancer"}}'
```

---

### Rebuild & Redeploy (if frontend cannot reach backend)
```bash
# Clean up
kubectl delete deployment portfolio-frontend || true
kubectl delete deployment portfolio-backend || true
kubectl delete service portfolio-frontend || true
kubectl delete service portfolio-backend || true

# Rebuild and push updated frontend with correct API origin
cd Frontend
docker build -t portfolio-frontend:latest .
docker tag portfolio-frontend:latest hamza559/portfolio-frontend:latest
docker push hamza559/portfolio-frontend:latest

# Redeploy backend (ClusterIP)
kubectl create deployment portfolio-backend --image=hamza559/portfolio-backend:latest
kubectl set env deployment/portfolio-backend \
  PORT=5000 \
  MONGODB_URI="your_mongodb_connection_string" \
  JWT_SECRET="your_secure_jwt_secret" \
  CLIENT_URL=http://localhost:5173 \
  CLOUDINARY_CLOUD_NAME="your_cloud_name" \
  CLOUDINARY_API_KEY="your_cloudinary_key" \
  CLOUDINARY_API_SECRET="your_cloudinary_secret" \
  SUPABASE_URL="your_supabase_url" \
  SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key" \
  NETLIFY_TOKEN="your_netlify_personal_access_token"
kubectl expose deployment portfolio-backend --port=5000 --target-port=5000 --type=ClusterIP

# Redeploy frontend (LoadBalancer)
kubectl create deployment portfolio-frontend --image=hamza559/portfolio-frontend:latest
kubectl expose deployment portfolio-frontend --port=80 --target-port=80 --type=LoadBalancer
```

---

### GitHub Repository & Useful Git Commands
```bash
git init
git add .
git config user.name "Your Name"
git config user.email "your.email@example.com"
git commit -m "Initial commit: Portfolio Creator"

# Create repo via GitHub CLI
gh repo create portfolio-creator --public --source=. --remote=origin --push

# Workflow
git status
git add README.md Dockerfile docker-compose.yml
git commit -m "Add Docker and deployment configurations"
git push -u origin main
git pull origin main
git checkout -b feature/k8s-adjustments
# ... work ...
git checkout main && git merge feature/k8s-adjustments
```

---

### Required Deliverables (adapt for your submission)
- GitHub Repository Link: your repo URL
- Docker Hub Images:
  - Backend: `https://hub.docker.com/r/hamza559/portfolio-backend`
  - Frontend: `https://hub.docker.com/r/hamza559/portfolio-frontend`
- AKS Public URL: `http://<FRONTEND-EXTERNAL-IP>`

Screenshots:
- Docker build and containers running
- Docker Hub push
- AKS cluster creation
- kubectl deployments/services
- Public access via external IP

---

### Environment Variables Summary

Backend (`Backend/.env`):
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
# or
# CLIENT_URLS=http://localhost:5173,http://localhost:5174

# Optional
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
NETLIFY_TOKEN=...
```

Frontend (dev only):
```env
VITE_API_URL=http://localhost:5000/api
```

Production notes:
- The backend serves the built frontend when `NODE_ENV=production` and the build is placed under `Backend/Frontend/dist` (as done by the root Dockerfile). In this mode, frontend API calls use the relative path `/api`.
- If deploying frontend separately with Nginx, ensure Nginx `proxy_pass` points to the correct backend Service in Kubernetes.

---

### Troubleshooting
- CORS: Ensure `CLIENT_URL` or `CLIENT_URLS` includes your frontend origin(s)
- MongoDB: Whitelist AKS egress IPs in MongoDB Atlas
- AKS RBAC: Ensure your user has permissions for deployments and services
- Docker build: Use `npm ci` and ensure lockfiles are present

Useful kubectl commands:
```bash
kubectl get deployments
kubectl get services
kubectl get pods
kubectl logs deployment/portfolio-backend
kubectl logs deployment/portfolio-frontend
kubectl rollout restart deployment portfolio-backend
kubectl rollout restart deployment portfolio-frontend
kubectl delete deployment portfolio-backend
kubectl delete deployment portfolio-frontend
kubectl delete service portfolio-backend
kubectl delete service portfolio-frontend
```

---

### Project Structure (relevant parts)
```
Portfolio_Creator/
├── Frontend/                 # React (Vite) frontend
│   ├── Dockerfile            # Frontend image (Nginx)
│   └── nginx.conf            # Nginx proxy for /api
├── Backend/                  # Node.js/Express backend
│   └── Dockerfile            # Backend image (port 5000)
├── Dockerfile                # Combined (frontend+backend) image
├── docker-compose.yml        # Local single-container setup
└── DEVOPS_DEPLOYMENT_GUIDE.md
```

Course: DevOps for Cloud Computing (CSC418)  | Semester: 7th, Fall 2025


