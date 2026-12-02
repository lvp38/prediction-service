FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

# onnxruntime-node ya incluye los binarios de CPU; evitamos que descargue los de CUDA (GPU)
ENV ONNXRUNTIME_NODE_INSTALL=skip

RUN npm ci --omit=dev

COPY . .

EXPOSE 3002

CMD ["node", "server.js"]
