from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./mvf_generator.db"
    JWT_SECRET: str = "change-me-in-production-use-a-long-random-string"
    JWT_EXPIRY_HOURS: int = 24
    FRONTEND_URL: str = "http://localhost:3000"
    GOOGLE_APPLICATION_CREDENTIALS: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
