#!/bin/bash

# Update package lists
sudo apt update

# Install PostgreSQL client
sudo apt -y install postgresql-client

# Install frontend dependencies
npm install --prefix frontend

# Download and install the Ollama CLI
curl -fsSL https://ollama.com/install.sh | sh

# Configure it to use your Ollama server container
echo 'export OLLAMA_HOST=http://ollama:11434' >> ~/.bashrc
source ~/.bashrc

# Command to create the database
psql -U postgres -h localhost -c "CREATE DATABASE chat_service_db;"

# Command to connect to the new database and enable the extension
psql -U postgres -h localhost -d chat_service_db -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Install dependencies from requirements.txt
pip install -r /workspaces/green-mind/chat/requirements.txt

