# ==========================================
# ÉTAPE 1 : Builder (compilation Angular)
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# On copie d'abord package.json et package-lock.json pour profiter du cache Docker
COPY package.json package-lock.json ./

# Installation propre et reproductible des dépendances Node
RUN npm ci

# On copie le reste du code source Angular et on compile en production
COPY . .
RUN npm run build


# ==========================================
# ÉTAPE 2 : Runtime (serveur web Nginx léger)
# ==========================================
FROM nginx:1.27-alpine AS runtime

# On remplace la configuration Nginx par défaut pour gérer le routage Angular et le proxy /api
COPY nginx.conf /etc/nginx/conf.d/default.conf

# On copie uniquement les fichiers statiques compilés depuis l'étape 1
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Port HTTP exposé par Nginx
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
