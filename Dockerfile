# ---------- build: compila API (TypeScript) e front-end (Vite) ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY web/package*.json ./web/
RUN npm ci --ignore-scripts && npm --prefix web ci --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
COPY web ./web
RUN npm run build && npm prune --omit=dev --ignore-scripts

# ---------- runtime ----------
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/package*.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/web/dist ./web/dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s CMD wget -qO- http://localhost:3000/ready || exit 1
# Aplica migrations, executa o seed (idempotente) e inicia o servidor
CMD ["npm", "run", "start:deploy"]
