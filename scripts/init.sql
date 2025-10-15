CREATE DATABASE "user";
CREATE DATABASE "chat_service_db";
CREATE DATABASE "assessment_service_db";

\connect chat_service_db

-- Enable the vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Table to store metadata for each chat session
CREATE TABLE chat_sessions (
    id bigserial PRIMARY KEY,
    user_id text NOT NULL,
    title text,
    summary text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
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
    emotion_score real, 
    analyzed_at timestamptz DEFAULT now(),
    UNIQUE(message_id, emotion_label) -- Prevent duplicate emotion entries for same message
);

\connect assessment_service_db

-- Stores every question in your test banks
CREATE TABLE item_bank (
    item_id varchar(10) PRIMARY KEY,
    content text NOT NULL,
    dimension varchar(50) NOT NULL, -- 'depression', 'adhd', etc.
    -- IRT Parameters
    discrimination float NOT NULL,
    difficulty float[] NOT NULL,
    guessing float DEFAULT 0.0,
    slipping float DEFAULT 1.0
);

-- Stores the state of an ongoing adaptive test
CREATE TABLE assessment_sessions (
    id bigserial PRIMARY KEY,
    user_id text NOT NULL,
    -- Store the state for all dimensions in a JSONB object
    -- e.g., {"depression": {"theta": 0.5, "sem": 0.8}, "adhd": {"theta": -0.2, "sem": 0.9}}
    session_state jsonb DEFAULT '{}'::jsonb,
    is_complete boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- Stores every answer given by a user in a session
CREATE TABLE user_responses (
    id bigserial PRIMARY KEY,
    session_id bigint NOT NULL REFERENCES assessment_sessions(id) ON DELETE CASCADE,
    item_id varchar(10) NOT NULL REFERENCES item_bank(item_id),
    answer int NOT NULL -- e.g., 0-4 for a 5-point Likert scale
);

-- Create an index for faster lookups on the item bank dimension
CREATE INDEX idx_item_bank_dimension ON item_bank (dimension);