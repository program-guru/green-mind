# Assessment Service

> Adaptive Psychological Assessment Engine powered by Item Response Theory

## Overview

The Assessment Service is GreenMind's intelligent psychological assessment engine that implements Computer Adaptive Testing (CAT) using Item Response Theory (IRT). This service dynamically adapts assessment questions based on user responses, providing precise measurements across multiple psychological domains while minimizing assessment length.

### Key Capabilities

- **Adaptive Question Selection**: Intelligent item selection using Fisher Information
- **Multi-Domain Assessment**: Concurrent evaluation of anxiety, depression, and stress
- **Real-time Processing**: Immediate theta estimation and confidence calculations
- **Efficient Assessment**: Average completion in 15-20 questions
- **High Precision**: Advanced IRT algorithms with confidence tracking

## System Architecture

### Core Components

#### 1. IRT Engine (`app/irt/grm.py`)

```python
class GRMEngine:
    """
    Implements Graded Response Model calculations:
    - P(θ) computation for response probabilities
    - EAP estimation with normal prior (μ=0, σ=1)
    - Fisher Information calculation
    - Numeric integration over θ ∈ [-4, 4]
    """
```

#### 2. Session Manager (`app/services/session_manager.py`)

```python
class SessionManager:
    """
    Handles assessment state:
    - Redis-based session management
    - Multi-domain progress tracking
    - Response pattern recording
    - Theta history maintenance
    """
```

#### 3. Question Selector (`app/services/selector.py`)

```python
class QuestionSelector:
    """
    Manages adaptive item selection:
    - Fisher Information optimization
    - Domain balancing algorithm
    - Exposure control
    - Difficulty adaptation
    """
```

#### 4. Scoring Service (`app/services/scoring.py`)

```python
class IRTScoring:
    """
    Processes response patterns:
    - Real-time theta estimation
    - Standard error computation
    - Confidence level calculation
    - Stability monitoring
    """
```

## Data Models

### Request/Response DTOs (`app/models/dto.py`)

```python
class StartResponse(BaseModel):
    session_id: str
    question: QuestionDTO

class AnswerRequest(BaseModel):
    question_id: str
    answer: int

class AnswerResponse(BaseModel):
    completed: bool
    next_question: Optional[str]
    questionsCompleted: int
    final_result: Optional[AssessmentResult]

class AssessmentResult(BaseModel):
    domains: Dict[str, DomainScore]
    completion_time: datetime
    confidence_level: float
```

### Domain Models (`app/models/assessment_session.py`)

```python
class AssessmentSession(BaseModel):
    session_id: str
    user_id: int
    start_time: datetime
    theta: Dict[str, float]
    se: Dict[str, float]
    answers: Dict[str, int]
    domain_states: Dict[str, DomainState]

class DomainState(BaseModel):
    theta: float
    se: float
    answered_items: List[str]
    theta_history: List[ThetaPoint]
```

## API Routes

### Assessment Controller (`app/routes/assessment.py`)

```python
@router.post("/start")
def start_assessment(x_user_id: int):
    """
    Initializes new assessment session:
    - Creates Redis session
    - Selects initial question
    - Initializes domain states
    Returns: StartResponse
    """

@router.post("/answer")
def answer_question(request: AnswerRequest, x_user_id: int):
    """
    Processes answer and selects next question:
    - Records response
    - Updates theta estimation
    - Selects optimal next question
    - Checks completion criteria
    Returns: AnswerResponse
    """

@router.post("/complete")
def force_complete(x_user_id: int):
    """
    Finalizes assessment:
    - Computes final scores
    - Persists results to PostgreSQL
    - Cleans up Redis session
    Returns: AssessmentResult
    """
```

### Session Controller (`app/routes/user_sessions.py`)

```python
@router.get("/sessions/{user_id}")
def get_user_sessions(user_id: int):
    """Retrieves user's assessment history"""

@router.get("/sessions/{session_id}/details")
def get_session_details(session_id: str):
    """Fetches detailed session information"""
```

## Supported Assessments

### Clinical Tools

1. **DASS-42 (Depression Anxiety Stress Scales)**

   - Depression Scale (14 items)
   - Anxiety Scale (14 items)
   - Stress Scale (14 items)
   - IRT Parameters: `/data/DASS42/Datasets/irt_parameters_*.csv`

2. **GAD-7 (Generalized Anxiety Disorder)**

   - 7 items
   - Gold standard screening tool
   - Parameters: `/data/GAD7+SWL5/irt_parameters_gad.csv`

3. **SWL-5 (Satisfaction with Life)**
   - 5 items
   - Positive psychology measure
   - Parameters: `/data/GAD7+SWL5/irt_parameters_swl.csv`

## Integration Guide

### API Examples

#### 1. Start Assessment

```http
POST /start
Header: x-user-id: <user-id>

Response:
{
    "success": true,
    "data": {
        "session_id": "550e8400-e29b-41d4-a716-446655440000",
        "question": {
            "item_id": "DASS_A1",
            "domain": "anxiety",
            "text": "How often do you feel nervous?"
        }
    }
}
```

#### 2. Submit Answer

```http
POST /answer
Header: x-user-id: <user-id>
Content-Type: application/json

{
    "question_id": "DASS_A1",
    "answer": 3
}

Response:
{
    "success": true,
    "data": {
        "next_question": {
            "item_id": "DASS_D1",
            "domain": "depression",
            "text": "..."
        },
        "questionsCompleted": 5,
        "completed": false,
        "domain_progress": {
            "anxiety": {
                "theta": 0.75,
                "se": 0.32
            }
        }
    }
}
```

#### 3. Get Final Results

```http
POST /complete
Header: x-user-id: <user-id>

Response:
{
    "success": true,
    "data": {
        "session_id": "550e8400-e29b-41d4-a716-446655440000",
        "completion_time": "2025-11-06T14:30:00Z",
        "domains": {
            "anxiety": {
                "score": 0.75,
                "confidence": 0.92,
                "interpretation": "Moderate"
            },
            "depression": {
                "score": -0.5,
                "confidence": 0.89,
                "interpretation": "Normal"
            },
            "stress": {
                "score": 1.2,
                "confidence": 0.95,
                "interpretation": "Severe"
            }
        },
        "assessment_quality": {
            "mean_se": 0.08,
            "completion_time_seconds": 342,
            "questions_answered": 18
        }
    }
}
```

## Development Setup

### Prerequisites

- Python 3.9+
- Redis 6.0+
- PostgreSQL 13.0+

### Environment Configuration

```bash
# .env
DATABASE_URL=postgresql://user:pass@localhost:5432/assessment
REDIS_URL=redis://localhost:6379

# Assessment Configuration
THETA_STABILITY_THRESHOLD=0.2
MAX_QUESTIONS_PER_DOMAIN=7
MIN_QUESTIONS_PER_DOMAIN=3
CONFIDENCE_THRESHOLD=0.90

# Service Configuration
LOG_LEVEL=INFO
ENABLE_SWAGGER=true
CORS_ORIGINS=["http://localhost:3000"]
```

### Installation

1. **Setup Python Environment**

```bash
python -m venv venv
source venv/bin/activate  # or .\venv\Scripts\activate on Windows
pip install -r requirements.txt
```

2. **Initialize Database**

```bash
# Create database
psql -U postgres -c "CREATE DATABASE assessment"

# Run migrations
alembic upgrade head
```

3. **Start Redis**

```bash
# Ensure Redis is running
redis-cli ping  # Should return PONG
```

4. **Launch Service**

```bash
fastapi dev app/main.py --port 9003
```

5. **Verify Installation**

```bash
curl http://localhost:8000/health
# Should return {"status": "healthy", "version": "1.0.0"}
```

## Technical Implementation

### IRT Algorithm Details

#### Ability Estimation

```python
def eap_estimate(responses: List[int], items: List[Item]) -> Tuple[float, float]:
    """
    Expected A Posteriori (EAP) estimation:
    - Prior: N(0, 1)
    - Integration range: θ ∈ [-4, 4]
    - Grid points: 81 (step=0.1)
    Returns: (theta, standard_error)
    """
```

#### Question Selection

```python
def select_next_item(theta: float, answered_items: List[str]) -> Item:
    """
    Item selection algorithm:
    1. Calculate Fisher Information for all unused items
    2. Apply exposure control weights
    3. Balance domain coverage
    4. Select maximum information item
    """
```

### Performance Optimizations

#### Session Management

- Redis hash structures for session data
- Automatic session expiration (30 minutes)
- Batch persistence to PostgreSQL
- Connection pooling

#### Computation Efficiency

- Numpy vectorization for IRT calculations
- Precomputed item parameters
- Caching of intermediate results
- Parallel domain processing

#### Database Design

```sql
-- Assessment Results
CREATE TABLE assessment_results (
    id UUID PRIMARY KEY,
    user_id INTEGER NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    completion_time TIMESTAMP WITH TIME ZONE,
    metadata JSONB
);

-- Response Patterns
CREATE TABLE response_patterns (
    assessment_id UUID REFERENCES assessment_results(id),
    question_id VARCHAR(50),
    response INTEGER,
    response_time INTEGER,
    theta_at_time FLOAT,
    se_at_time FLOAT
);
```

### Monitoring & Analytics

#### Key Metrics

- Response times (95th percentile)
- Session completion rates
- Domain-specific confidence levels
- Algorithm convergence speed

#### Health Checks

- Redis connectivity
- PostgreSQL connection pool
- Question bank integrity
- IRT parameter validation

## Documentation

Full API documentation available at `/docs` (Swagger UI)