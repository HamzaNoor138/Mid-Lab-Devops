# Docker Setup Guide - Portfolio Creator Project

## 📋 Task Breakdown (10 Marks Total)

- ✅ **Step 1:** Set up application locally (2 Marks)
- ✅ **Step 2:** Create Dockerfile (3 Marks)  
- ✅ **Step 3:** Build and run Docker container (3 Marks)
- ✅ **Step 4:** Push to Docker Hub (2 Marks)

---

## 🔧 **STEP 1: Set Up Application Locally (2 Marks)**

### **1.1 Verify Backend Setup**

```powershell
# Navigate to Backend folder
cd Backend

# Install dependencies
npm install

# Make sure you have .env file with all required variables
# Check if .env file exists
```

**Required .env variables:**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_min_32_characters
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_key
NETLIFY_TOKEN=your_netlify_token
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
```

**Test Backend:**
```powershell
# Start backend server
npm run dev

# Should see:
# Server is running on http://localhost:5000
# MongoDB connected successfully
```

### **1.2 Verify Frontend Setup**

```powershell
# Navigate to Frontend folder (new terminal)
cd Frontend

# Install dependencies
npm install

# Start frontend server
npm run dev

# Should see:
# VITE v7.x.x  ready in xxx ms
# ➜  Local:   http://localhost:5173/
```

### **1.3 Test Application Locally**

1. ✅ Backend runs on `http://localhost:5000`
2. ✅ Frontend runs on `http://localhost:5173`
3. ✅ Can login with demo account (test@gmail.com / 1234)
4. ✅ Can navigate between pages
5. ✅ Database connection works

**✅ Step 1 Complete** - Application runs locally without errors!

---

## 🐳 **STEP 2: Create Dockerfile (3 Marks)**

### **2.1 Backend Dockerfile**

Already created: `Backend/Dockerfile`

**Key Features:**
- Uses Node.js 18 Alpine (lightweight)
- Multi-stage build for optimization
- Non-root user for security
- Health check included
- Exposes port 5000

### **2.2 Frontend Dockerfile**

Already created: `Frontend/Dockerfile`

**Key Features:**
- Multi-stage build (build + production)
- Builds React app with Vite
- Uses Nginx for serving static files
- SPA routing configuration
- API proxy to backend

### **2.3 Docker Ignore Files**

Created: 
- `Backend/.dockerignore`
- `Frontend/.dockerignore`

**✅ Step 2 Complete** - Dockerfiles created successfully!

---

## 🏗️ **STEP 3: Build and Run Docker Container (3 Marks)**

### **3.1 Install Docker Desktop**

**Windows:**
1. Download Docker Desktop from https://www.docker.com/products/docker-desktop
2. Install and restart your computer
3. Verify installation:
   ```powershell
   docker --version
   docker-compose --version
   ```

### **3.2 Build Backend Docker Image**

```powershell
# Navigate to Backend directory
cd Backend

# Build the Docker image
docker build -t portfolio-creator-backend:latest .

# Verify image was created
docker images | findstr portfolio-creator-backend
```

**Expected output:**
```
REPOSITORY                    TAG       IMAGE ID       CREATED         SIZE
portfolio-creator-backend     latest    abc123def456   2 minutes ago   250MB
```

### **3.3 Run Backend Container**

**Option A: Run with environment variables inline**
```powershell
docker run -d \
  --name portfolio-backend \
  -p 5000:5000 \
  -e PORT=5000 \
  -e MONGODB_URI=your_mongodb_uri \
  -e JWT_SECRET=your_jwt_secret \
  -e CLOUDINARY_CLOUD_NAME=your_cloudinary_name \
  -e CLOUDINARY_API_KEY=your_cloudinary_key \
  -e CLOUDINARY_API_SECRET=your_cloudinary_secret \
  -e SUPABASE_URL=your_supabase_url \
  -e SUPABASE_SERVICE_ROLE_KEY=your_supabase_key \
  -e NETLIFY_TOKEN=your_netlify_token \
  -e CLIENT_URL=http://localhost:5173 \
  portfolio-creator-backend:latest
```

**Option B: Run with .env file (Recommended)**
```powershell
# Create a docker.env file in Backend folder with all your env variables
# Then run:
docker run -d \
  --name portfolio-backend \
  -p 5000:5000 \
  --env-file .env \
  portfolio-creator-backend:latest
```

**Verify container is running:**
```powershell
docker ps

# Check logs
docker logs portfolio-backend

# Should see:
# Server is running on http://localhost:5000
# MongoDB connected successfully
```

### **3.4 Build Frontend Docker Image**

```powershell
# Navigate to Frontend directory
cd Frontend

# Build the Docker image
docker build -t portfolio-creator-frontend:latest .

# Verify image was created
docker images | findstr portfolio-creator-frontend
```

### **3.5 Run Frontend Container**

```powershell
# Run frontend container
docker run -d \
  --name portfolio-frontend \
  -p 80:80 \
  --link portfolio-backend:backend \
  portfolio-creator-frontend:latest
```

**Or use separate terminals and test:**

```powershell
# Terminal 1: Backend
cd Backend
docker run -it --rm -p 5000:5000 --env-file .env portfolio-creator-backend:latest

# Terminal 2: Frontend  
cd Frontend
docker run -it --rm -p 8080:80 portfolio-creator-frontend:latest
```

**Test Application:**
- Backend: http://localhost:5000
- Frontend: http://localhost:80 (or 8080)

### **3.6 Verify Container Status**

```powershell
# List running containers
docker ps

# Check container logs
docker logs portfolio-backend
docker logs portfolio-frontend

# Test backend API
curl http://localhost:5000/api/design/get-designs
```

**✅ Step 3 Complete** - Docker containers built and running successfully!

---

## ☁️ **STEP 4: Push to Docker Hub (2 Marks)**

### **4.1 Create Docker Hub Account**

1. Go to https://hub.docker.com/
2. Sign up for a free account
3. Verify your email
4. Note your Docker Hub username (e.g., `yourusername`)

### **4.2 Login to Docker Hub**

```powershell
docker login

# Enter your Docker Hub username and password
# You should see: Login Succeeded
```

### **4.3 Tag Images for Docker Hub**

```powershell
# Tag backend image
docker tag portfolio-creator-backend:latest yourusername/portfolio-creator-backend:latest

# Tag frontend image
docker tag portfolio-creator-frontend:latest yourusername/portfolio-creator-frontend:latest

# Verify tags
docker images | findstr yourusername
```

### **4.4 Push Backend Image**

```powershell
docker push yourusername/portfolio-creator-backend:latest
```

**Expected output:**
```
The push refers to repository [docker.io/yourusername/portfolio-creator-backend]
abc123def456: Pushed
latest: digest: sha256:abc123... size: 1234
```

### **4.5 Push Frontend Image**

```powershell
docker push yourusername/portfolio-creator-frontend:latest
```

**Expected output:**
```
The push refers to repository [docker.io/yourusername/portfolio-creator-frontend]
def456ghi789: Pushed
latest: digest: sha256:def456... size: 2345
```

### **4.6 Verify on Docker Hub**

1. Go to https://hub.docker.com/
2. Navigate to "Repositories"
3. You should see:
   - `yourusername/portfolio-creator-backend`
   - `yourusername/portfolio-creator-frontend`

### **4.7 Pull and Run from Docker Hub (Optional Test)**

**Test pulling your images on another machine:**
```powershell
# Remove local images
docker rmi portfolio-creator-backend:latest
docker rmi portfolio-creator-frontend:latest

# Pull from Docker Hub
docker pull yourusername/portfolio-creator-backend:latest
docker pull yourusername/portfolio-creator-frontend:latest

# Run the pulled images
docker run -d -p 5000:5000 --env-file .env yourusername/portfolio-creator-backend:latest
docker run -d -p 80:80 yourusername/portfolio-creator-frontend:latest
```

**✅ Step 4 Complete** - Images pushed to Docker Hub successfully!

---

## 📝 **Quick Command Reference**

### **Build Commands**
```powershell
# Backend
cd Backend
docker build -t portfolio-creator-backend:latest .

# Frontend
cd Frontend
docker build -t portfolio-creator-frontend:latest .
```

### **Run Commands**
```powershell
# Backend
docker run -d --name portfolio-backend -p 5000:5000 --env-file .env portfolio-creator-backend:latest

# Frontend
docker run -d --name portfolio-frontend -p 80:80 portfolio-creator-frontend:latest
```

### **Docker Hub Commands**
```powershell
# Login
docker login

# Tag
docker tag portfolio-creator-backend:latest yourusername/portfolio-creator-backend:latest
docker tag portfolio-creator-frontend:latest yourusername/portfolio-creator-frontend:latest

# Push
docker push yourusername/portfolio-creator-backend:latest
docker push yourusername/portfolio-creator-frontend:latest
```

### **Useful Docker Commands**
```powershell
# List images
docker images

# List containers
docker ps              # Running
docker ps -a           # All

# View logs
docker logs portfolio-backend
docker logs portfolio-frontend

# Stop containers
docker stop portfolio-backend
docker stop portfolio-frontend

# Remove containers
docker rm portfolio-backend
docker rm portfolio-frontend

# Remove images
docker rmi portfolio-creator-backend:latest
docker rmi portfolio-creator-frontend:latest
```

---

## 🐛 **Troubleshooting**

### **Container Won't Start**
- Check logs: `docker logs portfolio-backend`
- Verify .env file has all required variables
- Check if port 5000 is already in use

### **Can't Connect to MongoDB**
- Verify MONGODB_URI is correct
- Check MongoDB network access (IP whitelist for Atlas)

### **Build Fails**
- Check Dockerfile syntax
- Verify all files are in correct locations
- Check .dockerignore isn't excluding needed files

### **Push to Docker Hub Fails**
- Verify you're logged in: `docker login`
- Check image is tagged correctly
- Ensure repository name follows Docker Hub naming rules

---

## ✅ **Checklist for Submission**

- [ ] Application runs locally without errors
- [ ] Backend Dockerfile created and tested
- [ ] Frontend Dockerfile created and tested
- [ ] Backend Docker image builds successfully
- [ ] Frontend Docker image builds successfully
- [ ] Backend container runs and serves API
- [ ] Frontend container runs and serves app
- [ ] Images tagged for Docker Hub
- [ ] Images pushed to Docker Hub
- [ ] Images visible on Docker Hub website

---

**Total Marks: 10/10** ✅

Good luck with your submission! 🚀

