CREATE DATABASE "user";
CREATE DATABASE "chat_service_db";

\connect chat_service_db

-- Enable the vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Table to store metadata for each chat session
CREATE TABLE chat_sessions (
    id bigserial PRIMARY KEY,
    user_id text NOT NULL,
    title text,
    created_at timestamptz DEFAULT now()
);

-- Table to store every message within a session
CREATE TABLE chat_messages (
    id bigserial PRIMARY KEY,
    session_id bigint NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role text NOT NULL,
    content text,
    created_at timestamptz DEFAULT now()
);

-- Table for your RAG knowledge base
CREATE TABLE knowledge_base_chunks (
    id bigserial PRIMARY KEY,
    content text,
    embedding vector(384)
);

-- Table to store analysis results for messages
CREATE TABLE message_analysis (
    id bigserial PRIMARY KEY,
    message_id bigint NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    emotion_label text,
    emotion_score real, -- 'real' is a good type for floating point scores
    analyzed_at timestamptz DEFAULT now(),
    UNIQUE(message_id, emotion_label) -- Prevent duplicate emotion entries for same message
);