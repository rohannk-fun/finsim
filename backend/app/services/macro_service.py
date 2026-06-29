from sqlalchemy.orm import Session
from app.repositories.macro_repo import MacroRepository
from app.schemas.macro import MacroIngestionRequest, MacroDataCreate

class MacroService:
    def __init__(self, db: Session):
        self.repo = MacroRepository(db)

    def ingest_macro_data(self, request: MacroIngestionRequest):
        ingested = []
        for item in request.data:
            # Simple deduplication could be added here if needed
            new_data = self.repo.create(MacroDataCreate(
                date=item.date,
                indicator=item.indicator,
                value=item.value
            ))
            ingested.append(new_data)
        return ingested

    def get_indicator_history(self, indicator: str):
        return self.repo.get_by_indicator(indicator)
