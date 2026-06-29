from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.stress_service import StressService
from pydantic import BaseModel

router = APIRouter(prefix="/stress", tags=["stress"])

class StressTestRequest(BaseModel):
    company_id: int
    scenario_id: int

@router.post("/run")
def run_stress_test(request: StressTestRequest, db: Session = Depends(get_db)):
    service = StressService(db)
    try:
        result, risks = service.run_stress_test(request.company_id, request.scenario_id)
        return {
            "message": "Stress test completed",
            "result_id": result.id,
            "summary": result.summary,
            "risk_count": len(risks),
            "risks": risks,
            "projections": result.results["projections"]
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/results/{company_id}")
def get_stress_results(company_id: int, db: Session = Depends(get_db)):
    from app.models.database import StressResult, RiskFlag
    results = db.query(StressResult).filter(StressResult.company_id == company_id).all()
    # In production, we'd use a response model to include risks
    return results
