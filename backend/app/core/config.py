from pydantic_settings import BaseSettings, SettingsConfigDict


#Cette classe récupère automatiquement la variable DATABASE_URL depuis .env.
class Settings(BaseSettings):
    DATABASE_URL: str

    model_config= SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()