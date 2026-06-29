import json
from datetime import datetime
from app.core.database import SessionLocal, engine
from app.models.database import Base
from app.services.ingestion_service import IngestionService
from app.schemas.financials import IngestionRequest, FinancialStatementBase
from app.services.macro_service import MacroService
from app.schemas.macro import MacroIngestionRequest, MacroDataBase
from app.models.database import Scenario

def create_tables():
    """Create all database tables if they don't exist."""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully.")

def seed_financials():
    db = SessionLocal()
    service = IngestionService(db)
    apple_data = IngestionRequest(
        ticker="AAPL",
        company_name="Apple Inc.",
        statements=[
            # 2021 Financial Data
            FinancialStatementBase(
                period_end_date=datetime(2021, 9, 30),
                statement_type="income",
                data={
                    "revenue": 274515000000,
                    "cost_of_revenue": 169559000000,
                    "operating_income": 108949000000,
                    "net_income": 94736000000,
                    "ebitda": 120233000000
                }
            ),
            FinancialStatementBase(
                period_end_date=datetime(2021, 9, 30),
                statement_type="balance",
                data={
                    "total_assets": 351002000000,
                    "total_liabilities": 287912000000,
                    "cash_and_equivalents": 34940000000,
                    "total_debt": 109207000000
                }
            ),
            # 2022 Financial Data
            FinancialStatementBase(
                period_end_date=datetime(2022, 9, 30),
                statement_type="income",
                data={
                    "revenue": 394328000000,
                    "cost_of_revenue": 223546000000,
                    "operating_income": 119437000000,
                    "net_income": 99803000000,
                    "ebitda": 130892000000
                }
            ),
            FinancialStatementBase(
                period_end_date=datetime(2022, 9, 30),
                statement_type="balance",
                data={
                    "total_assets": 352755000000,
                    "total_liabilities": 289555000000,
                    "cash_and_equivalents": 23646000000,
                    "total_debt": 108949000000
                }
            ),
            # 2023 Financial Data
            FinancialStatementBase(
                period_end_date=datetime(2023, 9, 30),
                statement_type="income",
                data={
                    "revenue": 383285000000,
                    "cost_of_revenue": 214137000000,
                    "operating_income": 114301000000,
                    "net_income": 96995000000,
                    "ebitda": 125820000000
                }
            ),
            FinancialStatementBase(
                period_end_date=datetime(2023, 9, 30),
                statement_type="balance",
                data={
                    "total_assets": 352583000000,
                    "total_liabilities": 290437000000,
                    "cash_and_equivalents": 29965000000,
                    "total_debt": 111088000000
                }
            )
        ]
    )
    try:
        service.ingest_financials(apple_data)
        print("Seeded financial data.")
    finally:
        db.close()

def seed_macro():
    db = SessionLocal()
    service = MacroService(db)
    macro_data = MacroIngestionRequest(
        data=[
            MacroDataBase(date=datetime(2021, 9, 30), indicator="gdp_growth", value=0.057),
            MacroDataBase(date=datetime(2022, 9, 30), indicator="gdp_growth", value=0.019),
            MacroDataBase(date=datetime(2023, 9, 30), indicator="gdp_growth", value=0.025),
            MacroDataBase(date=datetime(2021, 9, 30), indicator="inflation", value=0.07),
            MacroDataBase(date=datetime(2022, 9, 30), indicator="inflation", value=0.065),
            MacroDataBase(date=datetime(2023, 9, 30), indicator="inflation", value=0.034),
            MacroDataBase(date=datetime(2021, 9, 30), indicator="fed_funds_rate", value=0.0008),
            MacroDataBase(date=datetime(2022, 9, 30), indicator="fed_funds_rate", value=0.0433),
            MacroDataBase(date=datetime(2023, 9, 30), indicator="fed_funds_rate", value=0.0533),
        ]
    )
    try:
        service.ingest_macro_data(macro_data)
        print("Seeded macro data.")
    finally:
        db.close()

def seed_scenarios():
    db = SessionLocal()
    scenarios = [
        Scenario(
            name="Severe Recession",
            description="High inflation and negative GDP growth",
            parameters={
                "gdp_growth_shock": -0.03,
                "inflation_shock": 0.08,
                "fed_funds_rate_shock": 0.05,
                "rate_shock": 0.07
            }
        ),
        Scenario(
            name="Soft Landing",
            description="Moderate growth and stabilizing inflation",
            parameters={
                "gdp_growth_shock": 0.015,
                "inflation_shock": 0.02,
                "fed_funds_rate_shock": 0.03,
                "rate_shock": 0.04
            }
        )
    ]
    try:
        for s in scenarios:
            db.add(s)
        db.commit()
        print("Seeded scenarios.")
    finally:
        db.close()

if __name__ == "__main__":
    # Create tables first
    create_tables()
    
    # Then seed data
    seed_financials()
    seed_macro()
    seed_scenarios()
    
    print("\n✅ All seed data has been successfully loaded!")
    print("You can now access the API at http://localhost:8000")
    print("API documentation available at http://localhost:8000/docs")
