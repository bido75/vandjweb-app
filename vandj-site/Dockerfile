FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* values are compiled into the browser bundle, so they must be present at build time.
ARG NEXT_PUBLIC_SITE_URL=https://vandjwebdesign.com
ARG NEXT_PUBLIC_QUOTE_API_URL=https://quotes.vandjwebdesign.com
ARG NEXT_PUBLIC_QUOTE_PORTAL_URL=https://quotes.vandjwebdesign.com
ARG NEXT_PUBLIC_GA_ID=
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_QUOTE_API_URL=$NEXT_PUBLIC_QUOTE_API_URL \
    NEXT_PUBLIC_QUOTE_PORTAL_URL=$NEXT_PUBLIC_QUOTE_PORTAL_URL NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN=$NEXT_PUBLIC_PLAUSIBLE_DOMAIN NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/public ./public
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
USER app
EXPOSE 3000
CMD ["node", "server.js"]
