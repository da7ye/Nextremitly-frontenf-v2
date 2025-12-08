# frontend/Dockerfile
FROM node:22 AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/build /app/build
CMD ["serve", "-s", "build", "-l", "3000"]
