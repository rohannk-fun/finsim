import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.models.database import Base
from app.core.database import get_db
from app.models.database import Company, FinancialStatement, MacroData, Scenario, FinancialModel, StressResult, RiskFlag, AILog
from datetime import datetime

# Setup test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(name="db_session")
def db_session_fixture():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(name="client")
def client_fixture(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            db_session.close()
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()

def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_ingest_financials(client):
    # First, ensure no companies exist
    response = client.get("/ingestion/companies")
    assert response.status_code == 200
    assert response.json() == []

    ingestion_data = {
        "ticker": "TEST",
        "company_name": "Test Company Inc.",
        "statements": [
            {
                "period_end_date": "2022-12-31T00:00:00",
                "statement_type": "income",
                "data": {"revenue": 1000, "ebitda": 200}
            },
            {
                "period_end_date": "2023-12-31T00:00:00",
                "statement_type": "income",
                "data": {"revenue": 1200, "ebitda": 250}
            },
            {
                "period_end_date": "2023-12-31T00:00:00",
                "statement_type": "balance",
                "data": {"total_debt": 500, "cash": 100}
            }
        ]
    }
    response = client.post("/ingestion/financials", json=ingestion_data)
    assert response.status_code == 200
    assert response.json()["message"] == "Ingestion successful"
    assert response.json()["statements_count"] == 3

    response = client.get("/ingestion/companies")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["ticker"] == "TEST"

def test_ingest_macro_data(client):
    macro_data = {
        "data": [
            {"date": "2022-12-31T00:00:00", "indicator": "gdp_growth", "value": 0.02},
            {"date": "2023-12-31T00:00:00", "indicator": "gdp_growth", "value": 0.03},
            {"date": "2022-12-31T00:00:00", "indicator": "inflation", "value": 0.05},
            {"date": "2023-12-31T00:00:00", "indicator": "inflation", "value": 0.04}
        ]
    }
    response = client.post("/macro/ingest", json=macro_data)
    assert response.status_code == 200
    assert response.json()["message"] == "Macro data ingested"
    assert response.json()["count"] == 4

    response = client.get("/macro/gdp_growth")
    assert response.status_code == 200
    assert len(response.json()) == 2
    assert response.json()[0]["value"] == 0.02

def test_train_sensitivity_model(client, db_session):
    # Seed a company and financial statements
    company_data = {"ticker": "MODEL", "name": "Model Co.", "sector": "Tech", "industry": "Software"}
    db_session.add(Company(**company_data))
    db_session.commit()
    company = db_session.query(Company).filter_by(ticker="MODEL").first()

    statements_data = [
        {"company_id": company.id, "period_end_date": datetime(2021, 12, 31), "statement_type": "income", "data": {"revenue": 1000, "ebitda": 200}},
        {"company_id": company.id, "period_end_date": datetime(2022, 12, 31), "statement_type": "income", "data": {"revenue": 1100, "ebitda": 220}},
        {"company_id": company.id, "period_end_date": datetime(2023, 12, 31), "statement_type": "income", "data": {"revenue": 1200, "ebitda": 240}},
    ]
    for s_data in statements_data:
        db_session.add(FinancialStatement(**s_data))
    db_session.commit()

    # Seed macro data
    macro_data = [
        {"date": datetime(2021, 12, 31), "indicator": "gdp_growth", "value": 0.02},
        {"date": datetime(2022, 12, 31), "indicator": "gdp_growth", "value": 0.03},
        {"date": datetime(2023, 12, 31), "indicator": "gdp_growth", "value": 0.04},
    ]
    for m_data in macro_data:
        db_session.add(MacroData(**m_data))
    db_session.commit()

    train_request = {
        "company_id": company.id,
        "target_metric": "revenue",
        "macro_indicators": ["gdp_growth"]
    }
    response = client.post("/modeling/train", json=train_request)
    assert response.status_code == 200
    assert response.json()["message"] == "Model trained successfully"
    assert "model_id" in response.json()
    assert "rsquared" in response.json()

def test_run_stress_test(client, db_session):
    # Seed a company, statements, macro data, and a model
    company_data = {"ticker": "STRESS", "name": "Stress Co.", "sector": "Finance", "industry": "Banking"}
    db_session.add(Company(**company_data))
    db_session.commit()
    company = db_session.query(Company).filter_by(ticker="STRESS").first()

    statements_data = [
        {"company_id": company.id, "period_end_date": datetime(2022, 12, 31), "statement_type": "income", "data": {"revenue": 1000, "ebitda": 200}},
        {"company_id": company.id, "period_end_date": datetime(2023, 12, 31), "statement_type": "income", "data": {"revenue": 1100, "ebitda": 220}},
        {"company_id": company.id, "period_end_date": datetime(2023, 12, 31), "statement_type": "balance", "data": {"total_debt": 500, "cash": 100}},
    ]
    for s_data in statements_data:
        db_session.add(FinancialStatement(**s_data))
    db_session.commit()

    macro_data = [
        {"date": datetime(2022, 12, 31), "indicator": "gdp_growth", "value": 0.02},
        {"date": datetime(2023, 12, 31), "indicator": "gdp_growth", "value": 0.03},
    ]
    for m_data in macro_data:
        db_session.add(MacroData(**m_data))
    db_session.commit()

    model_data = {
        "company_id": company.id,
        "model_type": "ols_revenue",
        "parameters": {"coefficients": {"const": 1000, "gdp_growth": 5000}, "target_metric": "revenue", "macro_indicators": ["gdp_growth"]},
        "metrics": {"rsquared": 0.8, "adj_rsquared": 0.75, "n_obs": 3}
    }
    db_session.add(FinancialModel(**model_data))
    db_session.commit()
    model = db_session.query(FinancialModel).filter_by(company_id=company.id).first()

    scenario_data = {
        "name": "Test Scenario",
        "description": "A simple test scenario",
        "parameters": {"gdp_growth_shock": -0.01, "inflation_shock": 0.01, "rate_shock": 0.05}
    }
    db_session.add(Scenario(**scenario_data))
    db_session.commit()
    scenario = db_session.query(Scenario).filter_by(name="Test Scenario").first()

    stress_request = {
        "company_id": company.id,
        "scenario_id": scenario.id
    }
    response = client.post("/stress/run", json=stress_request)
    assert response.status_code == 200
    assert response.json()["message"] == "Stress test completed"
    assert "result_id" in response.json()
    assert "projections" in response.json()
    assert len(response.json()["projections"]) == 3
    assert len(response.json()["risks"]) >= 0 # Can be 0 or more

# Test AI narrative (using MockProvider by default in test environment)
def test_ai_narrative(client):
    test_results = {"projections": [{"year": 1, "revenue": 900, "ebitda": 180}]}
    response = client.post("/ai/narrative", json=test_results)
    assert response.status_code == 200
    assert "narrative" in response.json()
    assert "mock AI narrative" in response.json()["narrative"]
