# Chat Service

A FastAPI-based microservice for mental health chat functionality with integrated emotion analysis, RAG (Retrieval-Augmented Generation), and insights generation capabilities.

## Overview

The Chat Service is a core component of the GreenMind mental health platform that provides:

-    AI-powered therapeutic chat conversations using a mental health-focused LLM
-    Real-time emotion classification using a 27-emotion model
-    RAG-based responses grounded in CBT (Cognitive Behavioral Therapy) knowledge
-    Session management with conversation history
-    Emotional insights and analytics including word clouds and top emotions
-    Integration with journal entries from the user service

## Features

### 1. Chat Sessions

-    Create, read, update, and delete chat sessions
-    Each session maintains conversation history
-    Automatic session summarization
-    User-specific session isolation with authentication

### 2. AI-Powered Chat

-    Mental health-focused chatbot using `menzo-ai/mental-health-chatbot` model
-    RAG-enhanced responses using CBT knowledge base
-    Context-aware conversations maintaining chat history
-    4-bit quantization for efficient GPU usage

### 3. Emotion Analysis

-    Real-time emotion classification of user messages
-    27 emotion categories using `cirimus/modernbert-large-go-emotions`
-    Background processing for non-blocking emotion analysis
-    Emotion tracking across sessions

### 4. Insights & Analytics

-    **Word Cloud Generation**: Visualize frequently used words tagged with dominant emotions
-    **Top Emotions**: Track user's predominant emotional patterns over time
-    **Date Filtering**: Analyze emotions within specific time ranges
-    **Cross-Service Integration**: Combines chat messages and journal entries

### 5. Knowledge Base (RAG)

-    Vector similarity search using pgvector
-    Sentence embeddings via `sentence-transformers/all-MiniLM-L6-v2`
-    CBT-focused knowledge base from PDF documents
-    Semantic retrieval for contextual responses

## Architecture

```
chat-service/
├── main.py                 # FastAPI application entry point
├── ingest.py              # Knowledge base ingestion script
├── requirements.txt       # Python dependencies
├── .env                   # Environment configuration
├── models/                # Pydantic data models
│   ├── dto.py            # Generic DTO wrapper
│   ├── sessions.py       # Session-related models
│   ├── messages.py       # Message models
│   ├── emotions.py       # Emotion analysis models
│   └── insights.py       # Insights/analytics models
├── routes/               # API route handlers
│   ├── sessions.py       # Session endpoints
│   ├── messages.py       # Message endpoints
│   ├── insights.py       # Insights/analytics endpoints
│   └── exception_handlers.py  # Global exception handling
├── services/             # Business logic layer
│   ├── classification.py # Emotion classification
│   ├── generation.py     # LLM response generation
│   ├── retrieve.py       # RAG context retrieval
│   ├── summarization.py  # Session summarization
│   └── insights.py       # Analytics generation
├── analysis/             # Background processing
│   └── worker.py         # Async analysis tasks
├── db/                   # Database layer
│   └── chat.py           # PostgreSQL connection management
└── knowledge_base_docs/  # PDF documents for RAG
```

## Tech Stack

### Core Framework

-    **FastAPI** (0.117.1): High-performance async web framework
-    **Pydantic** (2.11.9): Data validation and serialization

### Machine Learning

-    **PyTorch** (2.8.0): Deep learning framework
-    **Transformers** (4.56.2): HuggingFace model hub
-    **Sentence Transformers** (5.1.1): Semantic embeddings
-    **Accelerate** (1.10.1): PyTorch optimization
-    **BitsAndBytes** (0.47.0): Model quantization

### Models Used

1. **Chat Generation**: `menzo-ai/mental-health-chatbot` (4-bit quantized)
2. **Emotion Classification**: `cirimus/modernbert-large-go-emotions` (27 emotions)
3. **Summarization**: `DISLab/SummLlama3.2-3B`
4. **Embeddings**: `sentence-transformers/all-MiniLM-L6-v2`

### Database & Storage

-    **PostgreSQL** with **pgvector** extension for vector similarity search
-    **psycopg2-binary** (2.9.10): PostgreSQL adapter

### NLP & Processing

-    **NLTK** (3.9.2): Natural language processing
-    **spaCy** (3.8.7): Advanced NLP
-    **WordCloud** (1.9.4): Text visualization

### Data Processing

-    **Pandas** (2.3.3): Data manipulation
-    **PyPDF2** (3.0.1): PDF parsing for knowledge base
-    **LlamaIndex**: Document processing and chunking

### Utilities

-    **httpx** (0.28.1): Async HTTP client for service communication
-    **python-dotenv** (1.1.1): Environment variable management

## API Endpoints

### Sessions

#### Create Session

```http
POST /session
Content-Type: application/json
x-user-id: {user_id}

{
  "title": "New Chat Session"
}
```

#### Get All Sessions

```http
GET /sessions
x-user-id: {user_id}
```

#### Get Session Details

```http
GET /session/{session_id}
x-user-id: {user_id}
```

Returns session with all messages and emotion analysis.

#### Rename Session

```http
PUT /session/{session_id}
x-user-id: {user_id}

{
  "title": "Updated Session Title"
}
```

#### Delete Session

```http
DELETE /session/{session_id}
x-user-id: {user_id}
```

#### Generate Session Summary

```http
POST /session/{session_id}/summary
x-user-id: {user_id}
```

Triggers background summarization task.

### Messages

#### Send Message

```http
POST /message/{session_id}
Content-Type: application/json
x-user-id: {user_id}

{
  "content": "I'm feeling anxious today"
}
```

Returns AI assistant's response. Triggers background emotion analysis.

### Insights

#### Classify Emotion

```http
POST /insights/emotions
Content-Type: application/json

{
  "content": "Text to analyze"
}
```

Returns scores for all 27 emotions.

#### Get Word Cloud Data

```http
GET /insights/wordcloud?emotions=joy,sadness&limit=50&start_date=2025-01-01
x-user-id: {user_id}
```

Parameters:

-    `emotions` (optional): Filter by specific emotions
-    `limit` (default: 50): Number of words to return
-    `start_date` (optional): Filter from date (YYYY-MM-DD)

#### Get Top Emotions

```http
GET /insights/top-emotions?limit=5&start_date=2025-01-01
x-user-id: {user_id}
```

Parameters:

-    `limit` (default: 5, range: 1-20): Number of top emotions
-    `start_date` (optional): Filter from date (YYYY-MM-DD)

## Database Schema

### Tables

#### chat_sessions

```sql
- id (SERIAL PRIMARY KEY)
- user_id (VARCHAR)
- title (VARCHAR)
- summary (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### chat_messages

```sql
- id (SERIAL PRIMARY KEY)
- session_id (INTEGER FK -> chat_sessions.id)
- role (VARCHAR) -- 'user' or 'assistant'
- content (TEXT)
- created_at (TIMESTAMP)
```

#### message_analysis

```sql
- id (SERIAL PRIMARY KEY)
- message_id (INTEGER FK -> chat_messages.id)
- emotion_label (VARCHAR)
- emotion_score (FLOAT)
- analyzed_at (TIMESTAMP)
- UNIQUE(message_id, emotion_label)
```

#### knowledge_base_chunks

```sql
- id (SERIAL PRIMARY KEY)
- content (TEXT)
- embedding (VECTOR) -- pgvector type
- created_at (TIMESTAMP)
```

## Configuration

### Environment Variables (.env)

```env
HUGGING_FACE_TOKEN=your_hf_token_here
USER_SERVICE_URL=http://localhost:9000
DB_CONNECTION_STRING=postgresql://root:root@postgres:5432/chat
```

### Required Setup

1. **HuggingFace Token**: Required for accessing gated models
2. **PostgreSQL with pgvector**: Database with vector extension enabled
3. **GPU (Recommended)**: CUDA-enabled GPU for optimal performance
4. **User Service**: Running instance for journal integration

## Installation

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Database Setup

Ensure PostgreSQL is running with pgvector extension:

```sql
CREATE EXTENSION vector;
```

Create required tables (run schema migrations).

### 3. Knowledge Base Ingestion

Place PDF documents in `knowledge_base_docs/` directory, then run:

```bash
python -m chat-service.ingest
```

This will:

-    Extract text from PDFs
-    Chunk documents into 512-token segments
-    Generate embeddings
-    Store in `knowledge_base_chunks` table

### 4. Run the Service

```bash
uvicorn chat-service.main:app --host 0.0.0.0 --port 8000
```

Or use FastAPI's development server:

```bash
fastapi dev main.py
```

## Usage Examples

### 1. Start a Conversation

```python
import httpx

async with httpx.AsyncClient() as client:
    # Create session
    response = await client.post(
        "http://localhost:8000/session",
        json={"title": "Anxiety Management"},
        headers={"x-user-id": "user123"}
    )
    session_id = response.json()["data"]["id"]

    # Send message
    response = await client.post(
        f"http://localhost:8000/message/{session_id}",
        json={"content": "I'm struggling with anxiety"},
        headers={"x-user-id": "user123"}
    )
    ai_response = response.json()["data"]["content"]
```

### 2. Analyze Emotions

```python
response = await client.post(
    "http://localhost:8000/insights/emotions",
    json={"content": "I feel overwhelmed and stressed"}
)
emotions = response.json()["data"]
# Returns: {"anxiety": 0.85, "sadness": 0.45, ...}
```

### 3. Generate Insights

```python
# Get word cloud for specific emotions
response = await client.get(
    "http://localhost:8000/insights/wordcloud",
    params={"emotions": ["anxiety", "fear"], "limit": 30},
    headers={"x-user-id": "user123"}
)
wordcloud_data = response.json()["data"]

# Get top emotions
response = await client.get(
    "http://localhost:8000/insights/top-emotions",
    params={"limit": 5, "start_date": "2025-01-01"},
    headers={"x-user-id": "user123"}
)
top_emotions = response.json()["data"]
```

## Key Components Explained

### 1. RAG Pipeline (Retrieval-Augmented Generation)

The service implements a RAG system to ground AI responses in CBT knowledge:

1. **Ingestion** (`ingest.py`): PDFs → Text Chunks → Embeddings → Vector DB
2. **Retrieval** (`services/retrieve.py`): User Query → Embedding → Similarity Search → Context
3. **Generation** (`services/generation.py`): Context + History + Query → LLM → Response

### 2. Emotion Analysis Pipeline

Background processing ensures non-blocking emotion analysis:

1. User sends message
2. Message saved to database
3. Background task queued for emotion analysis
4. Classification model processes text
5. All 27 emotion scores stored in `message_analysis`

### 3. Response Generation Flow

```
User Message → Session Validation → Retrieve RAG Context →
Build Prompt with History → LLM Generation → Save Response →
Queue Emotion Analysis → Return to User
```

### 4. Insights Generation

Combines multiple data sources for comprehensive analysis:

-    Chat messages (from chat-service database)
-    Journal entries (from user-service API)
-    Emotion classification on combined text
-    Aggregation and filtering by date/emotion

## Model Loading Strategy

All models are loaded at module import time (not on-demand):

-    Faster response times after initial load
-    Predictable memory usage
-    Graceful degradation if models fail to load
-    Efficient GPU memory management with quantization

## Error Handling

The service implements comprehensive error handling:

### Global Exception Handlers

-    **HTTPException**: Returns DTO-formatted error responses
-    **RequestValidationError**: Detailed validation error messages
-    **General Exception**: Catches unexpected errors, logs, and returns generic error

### DTO Response Format

All responses follow a consistent structure:

```json
{
  "success": true/false,
  "message": "Status message",
  "data": { ... } or null
}
```

## Performance Optimizations

1. **Model Quantization**: 4-bit quantization reduces VRAM usage
2. **Batch Processing**: Efficient embedding generation
3. **Connection Pooling**: Database connection context managers
4. **Background Tasks**: Non-blocking emotion analysis and summarization
5. **Vector Indexing**: Fast similarity search with pgvector
6. **Caching**: PyTorch model caching with `use_cache=True`

## Integration Points

### User Service Integration

-    Fetches journal entries for comprehensive emotion analysis
-    Uses `x-user-id` header for authentication
-    Falls back gracefully if user service unavailable

### API Gateway Integration

-    All requests should route through API Gateway
-    Gateway handles authentication and adds `x-user-id` header
-    Service validates user ID for all protected endpoints

## Limitations & Considerations

1. **GPU Required**: CPU inference is very slow for LLM generation
2. **Memory Requirements**: Models require ~8-12GB VRAM with quantization
3. **First Request Latency**: Model loading adds initial delay
4. **Context Window**: Limited to last 10 messages for conversation history
5. **Rate Limiting**: Consider implementing for production use
6. **Concurrent Requests**: Limited by GPU memory for parallel inference

## Future Enhancements

-    [ ] WebSocket support for streaming responses
-    [ ] Multi-language support
-    [ ] Fine-tuned emotion model for mental health context
-    [ ] Advanced analytics dashboard
-    [ ] Caching layer for common queries
-    [ ] Model serving optimization (vLLM, TensorRT)
-    [ ] A/B testing framework for different prompts
-    [ ] User feedback collection for model improvement

## Troubleshooting

### Models Not Loading

-    Check HuggingFace token in `.env`
-    Verify GPU availability: `nvidia-smi`
-    Check CUDA version compatibility
-    Ensure sufficient VRAM available

### Database Connection Issues

-    Verify PostgreSQL is running
-    Check `DB_CONNECTION_STRING` in `.env`
-    Ensure pgvector extension is installed

### Slow Response Times

-    Check GPU utilization
-    Monitor VRAM usage
-    Consider reducing `max_new_tokens` in generation
-    Optimize RAG retrieval `top_k` parameter

### Emotion Analysis Not Working

-    Check background task execution
-    Verify `message_analysis` table exists
-    Check model loading logs on startup

## Contributing

When contributing to this service:

1. Maintain the DTO response format for all endpoints
2. Add appropriate error handling and logging
3. Update this README for new features
4. Consider GPU memory impact of new models
5. Add type hints for all functions
6. Write tests for new endpoints

## License

Part of the GreenMind mental health platform.

---

For questions or issues, please contact the development team.
