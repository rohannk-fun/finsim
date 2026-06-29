# FinSim: AI-Augmented Financial Stress Testing Platform

FinSim is a production-grade web application designed to analyze how public companies perform under various macroeconomic shocks. It combines deterministic financial modeling with AI-assisted explanations and scenario generation.

## Objective

To create an AI-augmented financial stress testing platform that:

-   Ingests corporate financial statements.
-   Ingests macroeconomic data.
-   Trains sensitivity models (OLS regression).
-   Runs deterministic stress tests.
-   Detects financial risks.
-   Generates AI-assisted explanations and scenarios.

## Architecture Rules

FinSim adheres to a clean architecture, separating concerns between API, services, repositories, and models. Key rules include:

-   No business logic in API routes.
-   All financial logic must be deterministic Python code.
-   All AI logic must be isolated in a provider layer.
-   The system must be fully testable without AI.

## Tech Stack

**Backend (Python 3.12, FastAPI)**:

-   FastAPI, PostgreSQL, SQLAlchemy, Alembic
-   Pandas, NumPy, Statsmodels, Scikit-learn
-   Pydantic v2, httpx, APScheduler

**Frontend (Next.js, TypeScript)**:

-   Next.js, React, TypeScript, Tailwind CSS
-   Recharts, TanStack Query, Zustand

**AI Layer**:

-   Provider-based abstraction (LM Studio, OpenAI, Mock)

**Infrastructure**:

-   Docker + Docker Compose
-   Environment variable configuration, Structured logging, Health checks

**Testing**:

-   Pytest (backend), React Testing Library (frontend - planned)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository_url>
cd finsim
```

### 2. Environment Variables

Create a `.env` file in the `finsim/backend` directory with the following (or similar) configuration:

```env
DATABASE_URL=postgresql://postgres:postgres@db:5432/finsim
AI_PROVIDER=lmstudio
LMSTUDIO_BASE_URL=http://host.docker.internal:1234/v1
LMSTUDIO_MODEL=gemma-4-12b
OPENAI_API_KEY=
```

### 3. Run with Docker Compose

From the root `finsim` directory:

```bash
docker-compose up --build
```

This will:

-   Build the backend Docker image.
-   Start a PostgreSQL database container.
-   Start the FastAPI backend server.

### 4. Seed Initial Data

Once the backend is running, you can seed initial data (companies, financial statements, macro data, and scenarios) by running the `seed_data.py` script from within the backend container or directly from your host if Python dependencies are installed.

```bash
# From the finsim/backend directory
python seed_data.py
```

### 5. Run Frontend (Development)

From the `finsim/frontend` directory:

```bash
pnpm install
pnpm dev
```

Access the frontend at `http://localhost:3000`.

## Usage

1.  Navigate to the frontend dashboard.
2.  Select a company from the dropdown.
3.  Click "Run Stress Test" to see financial projections and risk assessments under a predefined scenario.
4.  Observe the AI-generated narrative providing insights into the results.

## Testing

**Backend Tests**:

1.  **Navigate to the backend directory:**
    ```bash
    cd finsim/backend
    ```
2.  **Run pytest:**
    ```bash
    pytest app/tests/test_backend.py
    ```

**Frontend Tests (Not yet implemented, but planned)**:

-   React Testing Library for component and integration tests.

## AI Integration

FinSim uses a provider-agnostic AI layer. The `AI_PROVIDER` environment variable (defaulting to `lmstudio`) determines which AI service is used. Supported providers include:

-   `lmstudio`: Connects to a local LM Studio instance.
-   `openai`: Connects to OpenAI API (requires `OPENAI_API_KEY`).
-   `mock`: A mock provider for testing and development without an active AI service.

## Deliverables

This project provides:

1.  Full backend (FastAPI)
2.  Full frontend (Next.js)
3.  Docker Compose setup
4.  Database models and initial schema
5.  Seed data for financials, macro, and scenarios
6.  Unit and integration tests for the backend
7.  Comprehensive `README.md` with setup and usage instructions

**Author**: Manus AI
