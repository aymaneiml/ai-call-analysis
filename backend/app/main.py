
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
<<<<<<< HEAD
=======
from app.api.routes import assemblyai, gemini, storage
>>>>>>> f9ad14b0f656e81d3d82777501845d97a3e6f1cc
from app.db.session import get_db
from app.api.routes import calls

app = FastAPI(
    title="AI Call Analysis API",
    description="API intelligente d'analyse des appels audio",
    version="1.0.0"
)

app.include_router(assemblyai.router)
app.include_router(gemini.router)
app.include_router(storage.router)

app.include_router(calls.router)

app.include_router(calls.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to AI Call Analysis API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Call Analysis Backend"
    }


@app.get("/health/database")
def database_health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "ai_call_analysis"
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        ) from error
