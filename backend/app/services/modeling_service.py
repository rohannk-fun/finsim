import pandas as pd
import numpy as np
import statsmodels.api as sm
from sqlalchemy.orm import Session
from app.repositories.financial_repo import FinancialRepository
from app.repositories.macro_repo import MacroRepository
from app.models.database import FinancialModel
from typing import List, Dict, Any

class ModelingService:
    def __init__(self, db: Session):
        self.db = db
        self.financial_repo = FinancialRepository(db)
        self.macro_repo = MacroRepository(db)

    def train_sensitivity_model(self, company_id: int, target_metric: str, macro_indicators: List[str]):
        """
        Trains an OLS regression model: target_metric ~ macro_indicators
        Example: revenue_growth ~ gdp_growth + inflation
        """
        # 1. Fetch Financial Data
        statements = self.financial_repo.get_statements_by_company(company_id, statement_type="income")
        if len(statements) < 3:
            raise ValueError("Insufficient financial history for modeling (minimum 3 periods required).")

        # Prepare financial dataframe
        fin_data = []
        for s in statements:
            fin_data.append({
                "date": s.period_end_date,
                "value": s.data.get(target_metric)
            })
        df_fin = pd.DataFrame(fin_data).sort_values("date")
        
        # Calculate growth rates if applicable or use raw values
        # For this implementation, we'll use raw values or YoY growth depending on metric
        # Let's assume we want to model the value directly for now, but in production, 
        # stationary transformations (like growth rates) are preferred.
        df_fin['target'] = df_fin['value']

        # 2. Fetch Macro Data
        macro_dfs = []
        for indicator in macro_indicators:
            data = self.macro_repo.get_by_indicator(indicator)
            df_m = pd.DataFrame([{"date": d.date, indicator: d.value} for d in data])
            if not df_m.empty:
                macro_dfs.append(df_m)

        if not macro_dfs:
            raise ValueError("No macro data found for selected indicators.")

        # 3. Merge Data
        df_combined = df_fin
        for df_m in macro_dfs:
            # Align macro data to financial periods (simplistic nearest-date join)
            df_combined = pd.merge_asof(df_combined, df_m.sort_values("date"), on="date", direction="backward")

        df_combined = df_combined.dropna()
        if len(df_combined) < 3:
            raise ValueError("Insufficient overlapping data points between financial and macro data.")

        # 4. Run OLS Regression
        X = df_combined[macro_indicators]
        X = sm.add_constant(X)
        y = df_combined['target']

        model = sm.OLS(y, X).fit()

        # 5. Save Model Parameters
        # Convert NaN values to None for JSON serialization
        def convert_nan(value):
            if isinstance(value, float):
                if np.isnan(value) or np.isinf(value):
                    return None
            return value
        
        coefficients = {k: convert_nan(v) for k, v in model.params.to_dict().items()}
        pvalues = {k: convert_nan(v) for k, v in model.pvalues.to_dict().items()}
        rsquared = convert_nan(float(model.rsquared))
        adj_rsquared = convert_nan(float(model.rsquared_adj))
        
        model_record = FinancialModel(
            company_id=company_id,
            model_type=f"ols_{target_metric}",
            parameters={
                "coefficients": coefficients,
                "pvalues": pvalues,
                "target_metric": target_metric,
                "macro_indicators": macro_indicators
            },
            metrics={
                "rsquared": rsquared,
                "adj_rsquared": adj_rsquared,
                "n_obs": int(model.nobs)
            }
        )
        self.db.add(model_record)
        self.db.commit()
        self.db.refresh(model_record)

        return model_record

    def get_company_models(self, company_id: int):
        return self.db.query(FinancialModel).filter(FinancialModel.company_id == company_id).all()
