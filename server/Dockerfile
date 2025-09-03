FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy TypeScript configuration
COPY tsconfig.json ./

# Copy source code
COPY *.ts ./

# Install TypeScript globally for compilation
RUN npm install -g typescript

# Compile TypeScript
RUN tsc

# Expose WebSocket port
EXPOSE 8080

# Start the server
CMD ["node", "dist/websocket-server.js"]
