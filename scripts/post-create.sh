#!/bin/bash

sudo apt update
sudo apt install postgresql-client


# Command to create the database
psql -U postgres -h localhost -c "CREATE DATABASE chat_service_db;"
psql -U postgres -h localhost -c "CREATE DATABASE knowledge_base;"

# Command to connect to the new database and enable the extension
psql -U postgres -h localhost -d chat_service_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
psql -U postgres -h localhost -d knowledge_base -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Install dependencies from requirements.txt
pip install -r /workspaces/${localWorkspaceFolderBasename}/chat/requirements.txt

