from sqlalchemy.orm import Session
from app.models.database import Company
from app.schemas.financials import CompanyCreate

class CompanyRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_ticker(self, ticker: str):
        return self.db.query(Company).filter(Company.ticker == ticker).first()

    def create(self, company: CompanyCreate):
        db_company = Company(**company.model_dump())
        self.db.add(db_company)
        self.db.commit()
        self.db.refresh(db_company)
        return db_company

    def list_all(self):
        return self.db.query(Company).all()
