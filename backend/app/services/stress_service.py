from sqlalchemy.orm import Session
from app.models.database import Scenario, StressResult, RiskFlag, FinancialModel, FinancialStatement
from app.repositories.financial_repo import FinancialRepository
import pandas as pd
import numpy as np
from typing import Dict, Any, List

class StressService:
    def __init__(self, db: Session):
        self.db = db
        self.financial_repo = FinancialRepository(db)

    def run_stress_test(self, company_id: int, scenario_id: int):
        # 1. Fetch Scenario and Models
        scenario = self.db.query(Scenario).filter(Scenario.id == scenario_id).first()
        models = self.db.query(FinancialModel).filter(FinancialModel.company_id == company_id).all()
        
        if not scenario or not models:
            raise ValueError("Scenario or trained models not found.")

        # 2. Fetch Latest Financials (Baseline)
        latest_stmt = self.financial_repo.get_statements_by_company(company_id, statement_type="income")[0]
        latest_balance = self.financial_repo.get_statements_by_company(company_id, statement_type="balance")[0]
        
        baseline_metrics = {**latest_stmt.data, **latest_balance.data}
        
        # 3. Apply Stress Scenarios
        # We'll project for 3 years
        projections = []
        current_metrics = baseline_metrics.copy()
        
        for year in range(1, 4):
            year_results = {"year": year}
            
            # Update metrics based on models
            for model in models:
                target = model.parameters["target_metric"]
                indicators = model.parameters["macro_indicators"]
                coeffs = model.parameters["coefficients"]
                
                # Prediction: intercept + sum(coeff * shock)
                prediction = coeffs.get("const", 0)
                for ind in indicators:
                    # Get shock value from scenario parameters
                    shock = scenario.parameters.get(f"{ind}_shock", 0)
                    prediction += coeffs.get(ind, 0) * shock
                
                # Update the metric in our projections
                year_results[target] = float(prediction)
            
            # Simple derived metrics (e.g., EBITDA margin, Interest Coverage)
            if "revenue" in year_results and "ebitda" in year_results:
                year_results["ebitda_margin"] = year_results["ebitda"] / year_results["revenue"]
            
            # Interest coverage assuming debt remains constant for simplicity
            if "ebitda" in year_results:
                total_debt = current_metrics.get("total_debt", 1)
                interest_rate = scenario.parameters.get("rate_shock", 0.05) # Simplified
                interest_expense = total_debt * interest_rate
                year_results["interest_coverage"] = year_results["ebitda"] / max(interest_expense, 1)
                year_results["total_debt"] = total_debt # Carry forward
            
            projections.append(year_results)
            current_metrics.update(year_results)

        # 4. Detect Risks
        risk_flags = self.detect_risks(projections)

        # 5. Save Results
        stress_result = StressResult(
            company_id=company_id,
            scenario_id=scenario_id,
            results={"projections": projections},
            summary=f"Stress test completed with {len(risk_flags)} risk flags detected."
        )
        self.db.add(stress_result)
        self.db.commit()
        self.db.refresh(stress_result)

        for risk in risk_flags:
            db_risk = RiskFlag(
                stress_result_id=stress_result.id,
                risk_type=risk["type"],
                severity=risk["severity"],
                explanation=risk["explanation"],
                affected_years=risk["years"]
            )
            self.db.add(db_risk)
        
        self.db.commit()
        return stress_result, risk_flags

    def detect_risks(self, projections: List[Dict[str, Any]]):
        risks = []
        
        # Thresholds
        EBITDA_MARGIN_THRESHOLD = 0.10
        INTEREST_COVERAGE_THRESHOLD = 2.0
        DEBT_EBITDA_THRESHOLD = 4.0

        low_margin_years = [p["year"] for p in projections if p.get("ebitda_margin", 1) < EBITDA_MARGIN_THRESHOLD]
        if low_margin_years:
            risks.append({
                "type": "Margin Compression",
                "severity": "High" if len(low_margin_years) > 1 else "Medium",
                "explanation": f"EBITDA margin falls below {EBITDA_MARGIN_THRESHOLD*100}%",
                "years": low_margin_years
            })

        low_coverage_years = [p["year"] for p in projections if p.get("interest_coverage", 10) < INTEREST_COVERAGE_THRESHOLD]
        if low_coverage_years:
            risks.append({
                "type": "Coverage Risk",
                "severity": "Critical" if any(p.get("interest_coverage", 10) < 1 for p in projections) else "High",
                "explanation": f"Interest coverage ratio falls below {INTEREST_COVERAGE_THRESHOLD}",
                "years": low_coverage_years
            })

        return risks
