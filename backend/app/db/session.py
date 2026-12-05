
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings

#Comprendre les trois éléments :
#- engine : représente le moteur de connexion à PostgreSQL.
#- SessionLocal : crée des sessions pour effectuer les opérations sur la base.
#- get_db() : fournit une session à un endpoint FastAPI et la ferme après utilisation.

# Connexion à PostgreSQL
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)


# Fabrique de sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# Classe de base pour nos modèles
class Base(DeclarativeBase):
    pass


# Dépendance FastAPI
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
