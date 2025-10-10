#!/bin/bash

# Install frontend dependencies
npm install --prefix frontend

# Run the init.sql script
PGPASSWORD=root psql -h postgres -U root -d postgres -f /workspaces/green-mind/scripts/init.sql