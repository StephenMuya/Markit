FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better caching
COPY package.json package-lock.json* ./
RUN npm install

# We don't copy the source code here because we will mount it via docker-compose for HMR
# COPY . .

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
