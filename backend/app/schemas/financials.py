from pydantic import BaseModel, Field
from datetime import datetime
from typing import Dict, List, Optional, Any

class CompanyBase(BaseModel):
    ticker: str
    name: str
    sector: Optional[str] = None
    industry: Optional[str] = None

class CompanyCreate(CompanyBase):
    pass

class Company(CompanyBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class FinancialStatementBase(BaseModel):
    period_end_date: datetime
    statement_type: str # income, balance, cashflow
    data: Dict[str, Any]

class FinancialStatementCreate(FinancialStatementBase):
    company_id: int

class FinancialStatement(FinancialStatementBase):
    id: int
    company_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class IngestionRequest(BaseModel):
    ticker: str
    
