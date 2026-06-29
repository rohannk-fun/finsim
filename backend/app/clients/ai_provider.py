from abc import ABC, abstractmethod
import httpx
import json
from app.core.config import get_settings
from typing import Dict, Any, List

class AIProvider(ABC):
    @abstractmethod
    async def generate_scenario(self, prompt: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def generate_narrative(self, stress_results: Dict[str, Any]) -> str:
        pass

class LMStudioProvider(AIProvider):
    def __init__(self):
        self.base_url = get_settings().LMSTUDIO_BASE_URL
        self.model = get_settings().LMSTUDIO_MODEL

    async def _call_api(self, prompt: str, system_prompt: str = "") -> str:
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.7
                    }
                )
                response.raise_for_status()
                return response.json()["choices"][0]["message"]["content"]
            except Exception as e:
                print(f"LM Studio Error: {e}")
                raise

    async def generate_scenario(self, prompt: str) -> Dict[str, Any]:
        system = "You are a macroeconomist. Return ONLY a JSON object with: scenario_name, description, gdp_growth_shock (float), inflation_shock (float), rate_shock (float)."
        result = await self._call_api(prompt, system)
        # In production, add strict JSON parsing/cleaning here
        return json.loads(result)

    async def generate_narrative(self, stress_results: Dict[str, Any]) -> str:
        prompt = f"Summarize these stress test results: {json.dumps(stress_results)}"
        system = "You are a financial analyst. Provide a concise executive summary. Do not invent data."
        return await self._call_api(prompt, system)

class OpenAIProvider(AIProvider):
    def __init__(self):
        self.api_key = get_settings().OPENAI_API_KEY
        self.base_url = "https://api.openai.com/v1"

    async def generate_scenario(self, prompt: str) -> Dict[str, Any]:
        # Implementation similar to LMStudio but with OpenAI SDK/API
        return {"error": "OpenAI Provider not fully implemented in this demo"}

    async def generate_narrative(self, stress_results: Dict[str, Any]) -> str:
        return "OpenAI Narrative Fallback"

class MockProvider(AIProvider):
    async def generate_scenario(self, prompt: str) -> Dict[str, Any]:
        return {
            "scenario_name": "AI Generated Shock",
            "description": f"Generated from: {prompt}",
            "gdp_growth_shock": -0.02,
            "inflation_shock": 0.05,
            "rate_shock": 0.04
        }

    async def generate_narrative(self, stress_results: Dict[str, Any]) -> str:
        return "This is a mock AI narrative explaining that the company faces moderate liquidity risks."

def get_ai_provider() -> AIProvider:
    if get_settings().AI_PROVIDER == "lmstudio":
        return LMStudioProvider()
    elif get_settings().AI_PROVIDER == "openai":
        return OpenAIProvider()
    else:
        return MockProvider()
