from sqlalchemy.orm import Session
from app.models.database import FinancialStatement
from app.schemas.financials import FinancialStatementCreate

class FinancialRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_statement(self, statement: FinancialStatementCreate):
        db_statement = FinancialStatement(**statement.model_dump())
        self.db.add(db_statement)
        self.db.commit()
        self.db.refresh(db_statement)
        return db_statement

    def get_statements_by_company(self, company_id: int, statement_type: str = None):
        query = self.db.query(FinancialStatement).filter(FinancialStatement.company_id == company_id)
        if statement_type:
            query = query.filter(FinancialStatement.statement_type == statement_type)
        return query.order_by(FinancialStatement.period_end_date.desc()).all()
