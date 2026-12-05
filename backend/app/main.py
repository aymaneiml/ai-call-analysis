from fastapi import FastAPI

app= FastAPI(
    title="AI Call Analysis API",
    description="API intelligente d'analyse des appels audio",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "message" : "Welcom to AI Call Analysis API",
        "status":"running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Call Analysis Backend"
    }