
import sqlite3

DB_NAME = "lexiscan.db"

def get_connection():
    return sqlite3.connect(DB_NAME)

def initialize_database():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            analysis_id INTEGER PRIMARY KEY AUTOINCREMENT,
            source_code TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tokens (
            token_id INTEGER PRIMARY KEY AUTOINCREMENT,
            analysis_id INTEGER,
            token_type TEXT,
            token_value TEXT,
            line_number INTEGER,
            FOREIGN KEY (analysis_id)
                REFERENCES analyses(analysis_id)
        )
    """)

    connection.commit()
    connection.close()

def save_analysis(source_code, tokens):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO analyses (source_code) VALUES (?)",
        (source_code,)
    )

    analysis_id = cursor.lastrowid

    for token in tokens:
        cursor.execute(
            """INSERT INTO tokens
            (analysis_id, token_type, token_value, line_number)
            VALUES (?, ?, ?, ?)""",
            (
                analysis_id,
                token["type"],
                token["value"],
                token["line"]
            )
        )

    connection.commit()
    connection.close()

def get_history():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT analysis_id, created_at
        FROM analyses
        ORDER BY analysis_id DESC
    """)

    rows = cursor.fetchall()
    connection.close()

    return rows
