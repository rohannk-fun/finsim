from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.macro import MacroIngestionRequest, MacroData
from app.services.macro_service import MacroService

router = APIRouter(prefix="/macro", tags=["macro"])

@router.post("/ingest")
def ingest_macro(request: MacroIngestionRequest, db: Session = Depends(get_db)):
    service = MacroService(db)
    try:
        data = service.ingest_macro_data(request)
        return {"message": "Macro data ingested", "count": len(data)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{indicator}", response_model=list[MacroData])
def get_macro_history(indicator: str, db: Session = Depends(get_db)):
    service = MacroService(db)
    return service.get_indicator_history(indicator)
