#!/bin/bash

# Install frontend dependencies
npm install --legacy-peer-deps --prefix frontend

# Install dependencies from requirements.txt
pip install -r /workspaces/green-mind/chat-service/requirements.txt
pip install -r /workspaces/green-mind/assessment-service/requirements.txt

# NLTK data
python -m nltk.downloader stopwords

# spaCy model
python -m spacy download en_core_web_sm

# Run the init.sql script
PGPASSWORD=root psql -h postgres -U root -d postgres -f /workspaces/green-mind/scripts/init.sql