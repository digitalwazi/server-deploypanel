FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/panel/package.json apps/panel/package.json
RUN npm install

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm --workspace apps/panel run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/apps/panel/.next/standalone ./
COPY --from=builder /app/apps/panel/.next/static ./apps/panel/.next/static
COPY --from=builder /app/apps/panel/public ./apps/panel/public
EXPOSE 3000
CMD ["node", "apps/panel/server.js"]
