# AI Call Analysis

Application web de gestion et d’analyse d’appels audio. Elle permet d’importer un enregistrement, de le transcrire avec AssemblyAI, puis d’en extraire un résumé, le sentiment, les sujets et les actions à suivre avec Gemini. Les fichiers audio sont stockés sur Cloudflare R2 et le traitement est exécuté en arrière-plan.

## Fonctionnalités

- Import de fichiers audio MP3, WAV, M4A, OGG, WEBM ou FLAC.
- Transcription et identification des interlocuteurs avec AssemblyAI.
- Analyse de la transcription avec Gemini.
- Consultation du tableau de bord, de l’historique, du statut et du détail des appels.
- Stockage des appels et de leurs résultats dans PostgreSQL.

## Architecture

- `frontend/` : interface Angular.
- `backend/` : API FastAPI, modèles SQLAlchemy et intégrations externes.
- `backend/app/tasks/` : tâches Celery de traitement des appels.
- `backend/migrations/` : migrations de base de données Alembic.
- `docker-compose.yml` : démarrage coordonné des services.

Le parcours d’un appel est le suivant : import dans l’interface → dépôt audio dans R2 → création de l’appel dans PostgreSQL → traitement Celery via Redis → transcription AssemblyAI → analyse Gemini → affichage du résultat dans l’interface.

## Configuration des clés et variables

Le backend a besoin de variables d’environnement pour PostgreSQL, AssemblyAI, Gemini et Cloudflare R2. Le nom du modèle Gemini est configurable avec `GEMINI_MODEL` (valeur par défaut : `gemini-2.5-flash`).

À la racine du dépôt, créez votre fichier local à partir du modèle :

```powershell
Copy-Item backend\.env.example backend\.env
```

Modifiez ensuite `backend/.env` avec vos identifiants réels. Ne partagez pas ce fichier et ne le commitez pas : il contient des clés secrètes. Le fichier `backend/.env.example` ne contient que des valeurs d’exemple.

## Démarrage avec Docker (recommandé)

Prérequis : Docker Desktop avec Docker Compose, ainsi que les clés AssemblyAI, Gemini et Cloudflare R2 configurées dans `backend/.env`.

1. Depuis la racine du dépôt, créez puis complétez le fichier d’environnement :

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

2. Dans `backend/.env`, renseignez les clés des services externes. Docker Compose fournit automatiquement les URL PostgreSQL et Redis adaptées au réseau Docker.

3. Construisez les images et démarrez l’application :

   ```powershell
   docker compose up --build
   ```

4. Accédez aux services :

   - Interface Angular : <http://localhost:4200>
   - API FastAPI : <http://localhost:8000>
   - Documentation interactive de l’API : <http://localhost:8000/docs>

Le premier démarrage peut prendre quelques minutes. Le backend applique les migrations Alembic au lancement. PostgreSQL conserve ses données dans le volume Docker `postgres_data`.

Pour arrêter les services :

```powershell
docker compose down
```

Les données PostgreSQL restent conservées après cette commande. Pour les supprimer également, utilisez `docker compose down --volumes` — cette commande efface les données enregistrées dans le volume.

## Démarrage local sans conteneur pour le backend et le frontend

Cette option nécessite Python 3.13, Node.js 22 et npm. PostgreSQL 16 et Redis doivent aussi être disponibles localement. Vous pouvez les démarrer avec Docker Compose après avoir créé `backend/.env` comme expliqué plus haut.

Dans `backend/.env`, utilisez les adresses locales des services. Par exemple, avec PostgreSQL démarré par le Compose du projet :

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/ai_call_analysis
REDIS_URL=redis://localhost:6379/0
```

### 1. Démarrer PostgreSQL et Redis

Depuis la racine, après avoir créé `backend/.env` :

```powershell
docker compose up -d postgres redis
```

### 2. Installer et démarrer le backend

Dans un terminal PowerShell :

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

L’API est alors accessible sur <http://localhost:8000>. La documentation interactive est sur <http://localhost:8000/docs>.

### 3. Démarrer le worker Celery

Dans un deuxième terminal PowerShell, depuis la racine du dépôt :

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
celery -A app.tasks.celery_app:celery_app worker --loglevel=info --pool=solo
```

Le pool `solo` convient au démarrage local sous Windows. Le worker consomme les tâches de Redis et traite les appels audio.

### 4. Installer et démarrer le frontend

Dans un troisième terminal PowerShell, depuis la racine :

```powershell
cd frontend
npm ci
npm start
```

L’interface de développement est disponible sur <http://localhost:4200>. Le proxy Angular redirige les requêtes `/api` vers le backend local sur le port 8000.

## Vérifications rapides

- `GET http://localhost:8000/health` vérifie que l’API répond.
- `GET http://localhost:8000/health/database` vérifie la connexion PostgreSQL.
- Les endpoints de test AssemblyAI, Gemini et R2 sont documentés dans Swagger sous la section `Tests`.

## Remarque

La version actuelle ne comporte pas encore de parcours d’authentification ; l’import utilise l’identifiant utilisateur `1`.
