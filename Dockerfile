FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
# Enquiries database lives here; mount a persistent volume at /app/data.
RUN mkdir -p /app/data && chown node:node /app/data
ENV DATA_DIR=/app/data
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]
