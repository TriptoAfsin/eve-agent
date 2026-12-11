# The agent service. Railway builds this file for every deploy of the template.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx eve build && npm prune --omit=dev

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app /app
# Sessions live here; the template mounts a volume on it.
RUN mkdir -p /app/.eve/.workflow-data
EXPOSE 3000
# Run eve itself, not through npx or npm: npm reports Railway's stop signal (SIGTERM) as a failed command, so every
# redeploy showed the old deploy as crashed. eve handles SIGTERM and shuts down cleanly on its own.
CMD ["node", "node_modules/eve/bin/eve.js", "start", "--host", "0.0.0.0"]
