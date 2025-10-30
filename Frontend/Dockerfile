# Simple React build and serve using Vite
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first (for better Docker caching)
COPY package*.json ./

# Install dependencies (use ci for consistency)
RUN npm ci

# Copy rest of the source code
COPY . .

# Build the app (generates /dist)
RUN npm run build

# Expose the Vite preview port
EXPOSE 3000

# Use vite preview to serve production build
CMD ["npx", "vite", "preview", "--port", "3000", "--host", "0.0.0.0"]
