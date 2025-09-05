# Multi-stage build for Encore.ts application
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /src

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /src
COPY --from=deps /src/node_modules ./node_modules
COPY . .

# Install Encore CLI
RUN npm install -g @encore/cli

# Build the application
RUN encore build

# Production image, copy all the files and run encore
FROM base AS runner
WORKDIR /src

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 encore

# Copy the standalone output
COPY --from=builder /src/dist ./dist
COPY --from=builder /src/package*.json ./
COPY --from=builder /src/encore.app ./encore.app

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Install Encore CLI in production
RUN npm install -g @encore/cli

USER encore

EXPOSE 4000

ENV PORT 4000
ENV HOSTNAME "0.0.0.0"

# Start the application
CMD ["encore", "run"]
