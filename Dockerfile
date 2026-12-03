# Étape 1 : installation et build, entièrement dans le conteneur
FROM node:22-alpine AS build

WORKDIR /app

# Copier d'abord les manifests pour profiter du cache Docker
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Étape 2 : serveur statique, sans Node ni dépendances de dev
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

ENV TZ=Europe/Paris
EXPOSE 80
