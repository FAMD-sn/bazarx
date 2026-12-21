# Production container for BAZARX API + WebSocket + Telegram Bot
FROM oven/bun:1-slim AS base
WORKDIR /app

# Install Node.js 22 runtime alongside Bun for stable express/ws execution
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
  && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && rm -rf /var/lib/apt/lists/*

COPY package.json bun.lock ./
RUN bun install

COPY . .

# Build frontend dist/ so direct visits to backend URL also serve the app
RUN bun run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["npx", "tsx", "server.ts"]
