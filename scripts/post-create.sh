#!/bin/bash

# Install frontend dependencies
npm install --prefix frontend

# Install dependencies from requirements.txt
pip install -r /workspaces/green-mind/chat-service/requirements.txt

# Run the init.sql script
PGPASSWORD=root psql -h postgres -U root -d chat_service_db -f /workspaces/green-mind/scripts/init.sql