# Multi-stage: build Angular, then run the Node API serving the built app.
FROM node:22-alpine AS fe
WORKDIR /fe
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npx ng build --configuration production

FROM node:22-alpine AS be
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY --chown=node:node backend/ ./
COPY --from=fe /fe/dist/frontend/browser /frontend/dist/frontend/browser
ENV NODE_ENV=production PORT=8100 FRONTEND_DIST=/frontend/dist/frontend/browser
RUN chown -R node:node /app
USER node
EXPOSE 8100
CMD ["node", "src/index.js"]
