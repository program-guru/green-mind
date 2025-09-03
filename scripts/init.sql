CREATE DATABASE chat_service_db;
CREATE DATABASE "user";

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
