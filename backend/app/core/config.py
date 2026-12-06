from pydantic_settings import BaseSettings, SettingsConfigDict


#Cette classe récupère automatiquement la variable DATABASE_URL depuis .env.
class Settings(BaseSettings):

    # Database
    DATABASE_URL: str

    # AssemblyAI
    ASSEMBLYAI_API_KEY: str

    # Gemini
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-2.5-flash"

    # Cloudflare R2
    R2_ACCOUNT_ID: str
    R2_ACCESS_KEY_ID: str
    R2_SECRET_ACCESS_KEY: str
    R2_BUCKET_NAME: str
    R2_ENDPOINT_URL: str
    R2_REGION: str = "auto"

    #redis
    REDIS_URL: str ="redis://localhost:6379/0"
    

    model_config= SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()