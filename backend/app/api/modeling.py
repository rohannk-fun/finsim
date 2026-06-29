from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.modeling_service import ModelingService
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/modeling", tags=["modeling"])

class TrainModelRequest(BaseModel):
    company_id: int
    target_metric: str
    macro_indicators: List[str]

@router.post("/train")
def train_model(request: TrainModelRequest, db: Session = Depends(get_db)):
    service = ModelingService(db)
    try:
        model = service.train_sensitivity_model(
            request.company_id, 
            request.target_metric, 
            request.macro_indicators
        )
        return {
            "message": "Model trained successfully",
            "model_id": model.id,
            "rsquared": model.metrics["rsquared"]
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")

@router.get("/company/{company_id}")
def get_models(company_id: int, db: Session = Depends(get_db)):
    service = ModelingService(db)
    return service.get_company_models(company_id)
