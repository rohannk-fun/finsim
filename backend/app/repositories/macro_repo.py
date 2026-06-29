from sqlalchemy.orm import Session
from app.models.database import MacroData
from app.schemas.macro import MacroDataCreate
from datetime import datetime

class MacroRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, data: MacroDataCreate):
        db_macro = MacroData(**data.model_dump())
        self.db.add(db_macro)
        self.db.commit()
        self.db.refresh(db_macro)
        return db_macro

    def get_by_indicator(self, indicator: str, start_date: datetime = None, end_date: datetime = None):
        query = self.db.query(MacroData).filter(MacroData.indicator == indicator)
        if start_date:
            query = query.filter(MacroData.date >= start_date)
        if end_date:
            query = query.filter(MacroData.date <= end_date)
        return query.order_by(MacroData.date.asc()).all()

    def get_all_indicators(self):
        return self.db.query(MacroData.indicator).distinct().all()
