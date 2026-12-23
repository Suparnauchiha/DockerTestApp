FROM node:24-alpine3.22

# Create non-root user and group
RUN addgroup -S app && adduser -S app -G app

WORKDIR /app

# Copy package files and install dependencies
COPY --chown=app:app package*.json ./
RUN npm ci --legacy-peer-deps

# Copy application source
COPY --chown=app:app . .

# Switch to non-root user
USER app

# Expose backend port
EXPOSE 3001

# Start app (uses "dev": "nodemon index.js" from your updated package.json)
CMD ["npm", "run", "dev"]
