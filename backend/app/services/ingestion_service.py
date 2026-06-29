from sqlalchemy.orm import Session
from app.repositories.company_repo import CompanyRepository
from app.repositories.financial_repo import FinancialRepository
from app.schemas.financials import IngestionRequest, CompanyCreate, FinancialStatementCreate

class IngestionService:
    def __init__(self, db: Session):
        self.company_repo = CompanyRepository(db)
        self.financial_repo = FinancialRepository(db)

    def ingest_financials(self, request: IngestionRequest):
        # 1. Ensure company exists
        company = self.company_repo.get_by_ticker(request.ticker)
        if not company:
            company = self.company_repo.create(CompanyCreate(
                ticker=request.ticker,
                name=request.company_name
            ))

        # 2. Ingest statements
        ingested = []
        for stmt in request.statements:
            new_stmt = self.financial_repo.create_statement(FinancialStatementCreate(
                company_id=company.id,
                period_end_date=stmt.period_end_date,
                statement_type=stmt.statement_type,
                data=stmt.data
            ))
            ingested.append(new_stmt)
        
        return company, ingested
