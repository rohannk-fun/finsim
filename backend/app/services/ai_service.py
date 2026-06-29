from app.clients.ai_provider import get_ai_provider
from sqlalchemy.orm import Session
from app.models.database import AILog, Scenario
import time
import json

class AIService:
    def __init__(self, db: Session):
        self.db = db
        self.provider = get_ai_provider()

    async def create_scenario_from_text(self, text: str):
        start_time = time.time()
        try:
            scenario_data = await self.provider.generate_scenario(text)
            
            # Save to DB
            scenario = Scenario(
                name=scenario_data.get("scenario_name", "AI Scenario"),
                description=scenario_data.get("description", ""),
                parameters={
                    "gdp_growth_shock": scenario_data.get("gdp_growth_shock", 0),
                    "inflation_shock": scenario_data.get("inflation_shock", 0),
                    "rate_shock": scenario_data.get("rate_shock", 0)
                },
                is_ai_generated=True
            )
            self.db.add(scenario)
            self.db.commit()
            self.db.refresh(scenario)

            # Log AI usage
            self._log_ai("generate_scenario", text, json.dumps(scenario_data), start_time)
            
            return scenario
        except Exception as e:
            self._log_ai("generate_scenario", text, f"Error: {str(e)}", start_time)
            raise

    async def get_analysis_narrative(self, stress_results: dict):
        start_time = time.time()
        try:
            narrative = await self.provider.generate_narrative(stress_results)
            self._log_ai("generate_narrative", json.dumps(stress_results), narrative, start_time)
            return narrative
        except Exception as e:
            return f"AI Narrative unavailable: {str(e)}"

    def _log_ai(self, provider_method: str, prompt: str, response: str, start_time: float):
        latency = int((time.time() - start_time) * 1000)
        log = AILog(
            provider=settings.AI_PROVIDER,
            prompt=prompt[:1000], # Truncate if too long
            response=response[:1000],
            latency_ms=latency
        )
        self.db.add(log)
        self.db.commit()

from app.core.config import settings
