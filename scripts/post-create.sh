#!/bin/bash

# Update package lists
sudo apt-get update

# Update npm to latest stable version
sudo npm install -g npm@latest

# Install frontend dependencies
npm install --prefix frontend

# # Download and install the Ollama CLI
# curl -fsSL https://ollama.com/install.sh | sh

# # Configure it to use your Ollama server container
# echo 'export OLLAMA_HOST=http://ollama:11434' >> ~/.bashrc
# source ~/.bashrc

# Upgrade pip
python3 -m pip install --upgrade pip

# Install dependencies from requirements.txt
pip install -r /workspaces/green-mind/chat-service/requirements.txt

# Install PostgreSQL client
sudo apt-get install -y postgresql-client

# Run the init.sql script
PGPASSWORD=root psql -h postgres -U root -d postgres -f /workspaces/green-mind/scripts/init.sql