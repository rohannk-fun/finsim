from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:postgres@db:5432/finsim"
    AI_PROVIDER: str = "lmstudio"
    FMP_API_KEY: str = "RpC24BagNvIYlMqMxHhIfHUjr40EpMIV"

    LMSTUDIO_BASE_URL: str = "http://host.docker.internal:1234/v1"
    LMSTUDIO_MODEL: str = "gemma-4-12b"
    OPENAI_API_KEY: str = ""
    TESTING_ENV: bool = False

    class Config:
        env_file = ".env"

def get_settings() -> Settings:
    return Settings()

settings = get_settings()
