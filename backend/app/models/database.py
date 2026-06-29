from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON, Text, Boolean
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    sector = Column(String)
    industry = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    statements = relationship("FinancialStatement", back_populates="company")
    models = relationship("FinancialModel", back_populates="company")

class FinancialStatement(Base):
    __tablename__ = "financial_statements"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    period_end_date = Column(DateTime, nullable=False)
    statement_type = Column(String, nullable=False)  # income, balance, cashflow
    data = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="statements")

class MacroData(Base):
    __tablename__ = "macro_data"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, nullable=False, index=True)
    indicator = Column(String, nullable=False, index=True)  # gdp, inflation, rates, etc.
    value = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Scenario(Base):
    __tablename__ = "scenarios"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    parameters = Column(JSON, nullable=False)  # {gdp_shock: float, ...}
    is_ai_generated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class StressResult(Base):
    __tablename__ = "stress_results"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    scenario_id = Column(Integer, ForeignKey("scenarios.id"), nullable=False)
    results = Column(JSON, nullable=False)
    summary = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class RiskFlag(Base):
    __tablename__ = "risk_flags"
    id = Column(Integer, primary_key=True, index=True)
    stress_result_id = Column(Integer, ForeignKey("stress_results.id"), nullable=False)
    risk_type = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    explanation = Column(Text)
    affected_years = Column(JSON)

class FinancialModel(Base):
    __tablename__ = "models"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    model_type = Column(String, nullable=False)
    parameters = Column(JSON, nullable=False)
    metrics = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="models")

class AILog(Base):
    __tablename__ = "ai_logs"
    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String, nullable=False)
    prompt = Column(Text)
    response = Column(Text)
    token_usage = Column(JSON)
    latency_ms = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)
