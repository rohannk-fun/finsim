from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.ai_service import AIService
from pydantic import BaseModel

router = APIRouter(prefix="/ai", tags=["ai"])

class ScenarioGenerationRequest(BaseModel):
    prompt: str

@router.post("/generate-scenario")
async def generate_scenario(request: ScenarioGenerationRequest, db: Session = Depends(get_db)):
    service = AIService(db)
    try:
        scenario = await service.create_scenario_from_text(request.prompt)
        return {
            "message": "Scenario generated",
            "scenario_id": scenario.id,
            "name": scenario.name
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/narrative")
async def get_narrative(results: dict, db: Session = Depends(get_db)):
    service = AIService(db)
    narrative = await service.get_analysis_narrative(results)
    return {"narrative": narrative}
