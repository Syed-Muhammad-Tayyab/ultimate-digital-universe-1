# Ultimate Digital Universe — self-hosted image (optional; Vercel needs no Docker). Developed by Syed Muhammad Tayyab
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci --omit=dev -w server --include-workspace-root
COPY server/ server/
COPY --from=build /app/client/dist client/dist
EXPOSE 5000
# Migrates, seeds an empty database and applies brand logos automatically on start.
CMD ["node", "server/src/index.js"]
