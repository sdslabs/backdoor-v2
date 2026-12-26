FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 HUSKY=0
RUN corepack enable && corepack prepare pnpm@10.28.2 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG HYDRA_ORIGIN=https://hydra:5005
ARG NEXT_PUBLIC_SSH_HOST
ENV HYDRA_ORIGIN=$HYDRA_ORIGIN
RUN pnpm exec tsc --noEmit
RUN pnpm build

FROM node:24-bookworm-slim AS web
ARG HYDRA_ORIGIN=https://hydra:5005
ENV HYDRA_ORIGIN=$HYDRA_ORIGIN
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD ["node","-e","fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1))"]
CMD ["node","server.js"]
