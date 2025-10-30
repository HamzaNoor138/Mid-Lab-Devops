# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

# Stage 2: Production
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY . .

# Expose port
EXPOSE 5000

# Health check (optional)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/auth/check-auth', (r) => {process.exit(r.statusCode === 401 || r.statusCode === 200 ? 0 : 1)})" || exit 1

# Start the app
CMD ["node", "server.js"]
