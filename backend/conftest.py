import pytest
import os
from app.models.database import Base
from app.core.database import configure_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    os.environ["AI_PROVIDER"] = "mock"
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
    configure_db(SQLALCHEMY_DATABASE_URL)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    del os.environ["AI_PROVIDER"]

@pytest.fixture(scope="session")
def anyio_backend():
    return "asyncio"
