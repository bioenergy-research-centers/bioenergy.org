FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY src ./src
COPY skills ./skills

EXPOSE 8081

CMD ["npm", "start"]
