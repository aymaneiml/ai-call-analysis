# ==========================================
# ÉTAPE 1 : Builder (installation des dépendances)
# ==========================================
FROM python:3.13-slim AS builder

# Évite de créer des fichiers .pyc et force l'affichage immédiat des logs Python
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# On crée un environnement virtuel isolé (/opt/venv) pour le copier facilement ensuite
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# On copie d'abord requirements.txt pour profiter du cache Docker
COPY requirements.txt .

# Installation des dépendances (+ packaging requis par le transport Redis de kombu/Celery)
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt packaging


# ==========================================
# ÉTAPE 2 : Runtime (image finale légère)
# ==========================================
FROM python:3.13-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# Bonne pratique sécurité : exécuter l'application avec un utilisateur non-root
RUN useradd --create-home --shell /bin/bash appuser

# On récupère uniquement l'environnement virtuel compilé depuis l'étape 1
COPY --from=builder /opt/venv /opt/venv

# On copie le code source de l'application et les migrations Alembic
COPY app ./app
COPY migrations ./migrations
COPY alembic.ini .

# On donne les droits à l'utilisateur non-root
RUN chown -R appuser:appuser /app
USER appuser

# Port exposé par FastAPI / Uvicorn
EXPOSE 8000

# Commande par défaut : lance l'API FastAPI
# (Le service celery_worker dans docker-compose.yml surchargera cette commande)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
