# 🐳 Quick Start - Docker Commands

## **All Commands in One Place**

### **STEP 1: Verify Local Setup (2 Marks)**

```powershell
# Test Backend
cd Backend
npm install
npm run dev
# Should run on http://localhost:5000

# Test Frontend (new terminal)
cd Frontend
npm install
npm run dev
# Should run on http://localhost:5173
```

---

### **STEP 2: Build Docker Images (3 Marks)**

#### **Build Backend Image:**
```powershell
cd Backend
docker build -t portfolio-creator-backend:latest .
```

#### **Build Frontend Image:**
```powershell
cd Frontend
docker build -t portfolio-creator-frontend:latest .
```

#### **Verify Images Created:**
```powershell
docker images
```

---

### **STEP 3: Run Docker Containers (3 Marks)**

#### **Option A: Run Separately**

**Backend:**
```powershell
cd Backend
docker run -d --name portfolio-backend -p 5000:5000 --env-file .env portfolio-creator-backend:latest
```

**Frontend:**
```powershell
cd Frontend
docker run -d --name portfolio-frontend -p 80:80 portfolio-creator-frontend:latest
```

#### **Option B: Use Docker Compose (Easier)**
```powershell
# Make sure .env file exists in root or Backend folder
docker-compose up -d

# To stop
docker-compose down
```

#### **Verify Containers Running:**
```powershell
docker ps
docker logs portfolio-backend
docker logs portfolio-frontend
```

**Test:**
- Backend: http://localhost:5000/api/design/get-designs
- Frontend: http://localhost:80

---

### **STEP 4: Push to Docker Hub (2 Marks)**

#### **4.1 Login:**
```powershell
docker login
```

#### **4.2 Tag Images:**
```powershell
# Replace 'yourusername' with your Docker Hub username
docker tag portfolio-creator-backend:latest yourusername/portfolio-creator-backend:latest
docker tag portfolio-creator-frontend:latest yourusername/portfolio-creator-frontend:latest
```

#### **4.3 Push Images:**
```powershell
docker push yourusername/portfolio-creator-backend:latest
docker push yourusername/portfolio-creator-frontend:latest
```

#### **Verify on Docker Hub:**
Go to https://hub.docker.com/repositories and check your images are there!

---

## **Useful Commands:**

```powershell
# View running containers
docker ps

# View all containers
docker ps -a

# View logs
docker logs portfolio-backend
docker logs portfolio-frontend

# Stop containers
docker stop portfolio-backend portfolio-frontend

# Remove containers
docker rm portfolio-backend portfolio-frontend

# Remove images
docker rmi portfolio-creator-backend:latest
docker rmi portfolio-creator-frontend:latest

# Clean up everything
docker system prune -a
```

---

## **Complete Step-by-Step Example:**

```powershell
# 1. Build images
cd Backend
docker build -t portfolio-creator-backend:latest .

cd ../Frontend
docker build -t portfolio-creator-frontend:latest .

# 2. Run containers
cd ../Backend
docker run -d --name portfolio-backend -p 5000:5000 --env-file .env portfolio-creator-backend:latest

cd ../Frontend
docker run -d --name portfolio-frontend -p 80:80 portfolio-creator-frontend:latest

# 3. Login to Docker Hub
docker login

# 4. Tag and push
docker tag portfolio-creator-backend:latest yourusername/portfolio-creator-backend:latest
docker tag portfolio-creator-frontend:latest yourusername/portfolio-creator-frontend:latest

docker push yourusername/portfolio-creator-backend:latest
docker push yourusername/portfolio-creator-frontend:latest
```

**Done! ✅**

