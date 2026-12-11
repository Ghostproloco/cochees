FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY js ./js
RUN npm run build
COPY server ./server
COPY assets ./assets
COPY index.html firebase.web.json ./
ENV NODE_ENV=production PORT=8080
USER node
CMD ["node", "server/index.js"]
