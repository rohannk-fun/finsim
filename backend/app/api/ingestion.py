from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.financials import IngestionRequest, Company
from app.services.ingestion_service import IngestionService

router = APIRouter(prefix="/ingestion", tags=["ingestion"])

@router.post("/financials")
def ingest_financials(request: IngestionRequest, db: Session = Depends(get_db)):
    service = IngestionService(db)
    try:
        company, statements = service.ingest_financials(request)
        return {
            "message": "Ingestion successful",
            "company_id": company.id,
            "statements_count": len(statements)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/companies", response_model=list[Company])
def list_companies(db: Session = Depends(get_db)):
    from app.repositories.company_repo import CompanyRepository
    repo = CompanyRepository(db)
    return repo.list_all()
