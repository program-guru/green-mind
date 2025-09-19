import psycopg2
import os
from contextlib import contextmanager

# Get the connection string from environment or use default
DB_CONNECTION_STRING = os.environ.get(
    "DB_CONNECTION_STRING", 
    "postgresql://root:root@postgres:5432/assessment_service_db"
)

@contextmanager
def get_db_connection():
    """Context manager for database connections"""
    conn = psycopg2.connect(DB_CONNECTION_STRING)
    try:
        yield conn
    finally:
        conn.close()

@contextmanager
def get_db_cursor(commit=False):
    """Context manager for database cursors"""
    with get_db_connection() as conn:
        cur = conn.cursor()
        try:
            yield cur
            if commit:
                conn.commit()
        finally:
            cur.close()
