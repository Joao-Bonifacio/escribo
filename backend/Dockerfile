FROM node:alpine3.2

WORKDIR /usr/src/api

COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 8080

CMD ["sh", "-c", "npm run db; npm run prod"]
