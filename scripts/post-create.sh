#!/bin/bash

# Update package lists
sudo apt update

# Update npm to latest stable version
npm install -g npm@latest

# Install frontend dependencies
npm install --prefix frontend

# Download and install the Ollama CLI
curl -fsSL https://ollama.com/install.sh | sh

# Configure it to use your Ollama server container
echo 'export OLLAMA_HOST=http://ollama:11434' >> ~/.bashrc
source ~/.bashrc

# Install PostgreSQL client
sudo apt -y install postgresql-client

# Execute the combined SQL initialization script
psql -U postgres -h localhost -f init.sql

# Upgrade pip
python3 -m pip install --upgrade pip

# Install dependencies from requirements.txt
pip install -r /workspaces/green-mind/chat-service/requirements.txt

