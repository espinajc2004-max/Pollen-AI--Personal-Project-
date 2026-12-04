# From the NestJS docs (Deployment → "Dockerizing your application"), with our Node version,
# port and .npmrc. Build: docker build -t edu-platform-back-end .
# Run:   docker run -p 3001:3001 -e FRONTEND_URL=https://<front end> edu-platform-back-end

# Same Node major as .nvmrc
FROM node:22

WORKDIR /usr/src/app

# Install first, so this layer is cached until package*.json changes. .npmrc = legacy peer deps.
COPY package*.json .npmrc ./
RUN npm ci

COPY . .
RUN npm run build

# Set after the build: install and build need the dev dependencies (Nest CLI, TypeScript).
# Docs: Deployment → "NODE_ENV=production" (also switches our logs to JSON).
ENV NODE_ENV=production

EXPOSE 3001
CMD ["node", "dist/main"]
