# 🐳 Build Docker Images - Step by Step

## **Step 1: Navigate to Frontend Directory**

```powershell
cd Frontend
```

## **Step 2: Verify Dockerfile Exists**

```powershell
dir Dockerfile
```

**Expected output:** Should show `Dockerfile` file exists

## **Step 3: Build the Frontend Docker Image**

```powershell
docker build -t portfolio-creator-frontend:latest .
```

**What this does:**
- `-t portfolio-creator-frontend:latest` - Tags the image with name and version
- `.` - Uses the current directory (Frontend) as build context

**Expected output:**
```
[+] Building X.XXs (XX/XX) FINISHED
 => [internal] load build definition from Dockerfile
 => => transferring dockerfile: XXXB
 => [internal] load .dockerignore
 => => transferring context: XXXB
 => [builder 1/6] FROM docker.io/library/node:18-alpine
 => [builder 2/6] WORKDIR /app
 => [builder 3/6] COPY package*.json ./
 => [builder 4/6] RUN npm ci
 => [builder 5/6] COPY . .
 => [builder 6/6] RUN npm run build
 => [stage-1 1/4] FROM docker.io/library/nginx:alpine
 => [stage-1 2/4] COPY --from=builder /app/dist /usr/share/nginx/html
 => [stage-1 3/4] RUN echo 'server { ...' > /etc/nginx/conf.d/default.conf
 => [stage-1 4/4] EXPOSE 80
 => exporting to image
 => => exporting layers
 => => writing image sha256:abc123...
 => => naming to docker.io/library/portfolio-creator-frontend:latest

Successfully built abc123def456
Successfully tagged portfolio-creator-frontend:latest
```

**Build time:** Usually takes 2-5 minutes (first time) depending on your internet speed.

## **Step 4: Verify Image Was Created**

```powershell
docker images | findstr portfolio-creator-frontend
```

**Expected output:**
```
portfolio-creator-frontend   latest    abc123def456   2 minutes ago   50MB
```

## **Step 5: (Optional) Test the Container Locally**

```powershell
docker run -d --name portfolio-frontend-test -p 8080:80 portfolio-creator-frontend:latest
```

**Check if it's running:**
```powershell
docker ps | findstr portfolio-frontend-test
```

**Test in browser:** Open `http://localhost:8080`

**Stop the test container:**
```powershell
docker stop portfolio-frontend-test
docker rm portfolio-frontend-test
```

---

## **If Build Fails - Troubleshooting:**

### **Error: "Cannot find Dockerfile"**
```powershell
# Make sure you're in Frontend directory
cd Frontend
# Check if Dockerfile exists (case-sensitive on Linux, but Windows is usually case-insensitive)
dir Dockerfile
```

### **Error: "npm ci failed"**
- Check if `package.json` and `package-lock.json` exist
- Verify network connection
- Try clearing npm cache: `docker system prune -a`

### **Error: "Build failed - npm run build"**
- Check if all dependencies are in `package.json`
- Verify `vite.config.js` exists
- Check for syntax errors in React code

### **Error: "Permission denied" or "Access denied"**
- Run PowerShell as Administrator
- Or use WSL if available

---

## **Next Steps After Building:**

### **Build Backend Image:**
```powershell
cd ../Backend
docker build -t portfolio-creator-backend:latest .
```

### **Run Both Containers:**
See `DOCKER_SETUP_GUIDE.md` or `QUICK_START_DOCKER.md` for complete instructions.

---

## **Quick Reference Commands:**

```powershell
# Build frontend image
cd Frontend
docker build -t portfolio-creator-frontend:latest .

# Check images
docker images

# Run container (test)
docker run -d -p 8080:80 --name portfolio-frontend portfolio-creator-frontend:latest

# View logs
docker logs portfolio-frontend

# Stop container
docker stop portfolio-frontend

# Remove container
docker rm portfolio-frontend

# Remove image (if needed)
docker rmi portfolio-creator-frontend:latest
```

---

**Ready to build? Run the commands above! 🚀**

