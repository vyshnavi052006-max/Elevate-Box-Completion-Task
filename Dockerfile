FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY docs ./docs
COPY README.md ./
COPY .env.example ./
EXPOSE 5000
CMD ["npm", "start"]
