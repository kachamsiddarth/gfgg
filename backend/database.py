import sqlite3
import pandas as pd
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "campaigns.db")

def get_connection():
    """Get a connection to the SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the database (create file if not exists)."""
    conn = get_connection()
    conn.close()

def load_csv(file_path: str) -> dict:
    """
    Load a CSV file into the 'campaigns' table.
    Returns column info and row count.
    """
    df = pd.read_csv(file_path)

    # Clean column names: strip whitespace, replace spaces with underscores
    df.columns = [col.strip().replace(" ", "_") for col in df.columns]

    conn = get_connection()
    # Drop existing table and recreate
    conn.execute("DROP TABLE IF EXISTS campaigns")
    conn.commit()

    df.to_sql("campaigns", conn, if_exists="replace", index=False)
    conn.commit()

    row_count = len(df)
    columns = list(df.columns)
    sample = df.head(3).to_dict(orient="records")

    conn.close()

    return {
        "row_count": row_count,
        "columns": columns,
        "sample": sample
    }

def load_csv_from_bytes(file_bytes: bytes, filename: str) -> dict:
    """Load CSV from uploaded file bytes."""
    import io
    
    # Try different encodings
    encodings_to_try = ['utf-8', 'iso-8859-1', 'cp1252', 'latin1']
    df = None
    
    for encoding in encodings_to_try:
        try:
            df = pd.read_csv(io.BytesIO(file_bytes), encoding=encoding)
            break
        except UnicodeDecodeError:
            continue
            
    if df is None:
        raise ValueError("Could not decode the CSV file. Please ensure it is saved with UTF-8 encoding.")

    # Clean column names
    df.columns = [str(col).strip().replace(" ", "_") for col in df.columns]

    # Replace NaNs with empty string to avoid robust JSON serialization errors in FastAPI
    df = df.fillna("")

    conn = get_connection()
    conn.execute("DROP TABLE IF EXISTS campaigns")
    conn.commit()

    df.to_sql("campaigns", conn, if_exists="replace", index=False)
    conn.commit()

    row_count = len(df)
    columns = list(df.columns)
    sample = df.head(3).to_dict(orient="records")

    conn.close()

    return {
        "row_count": row_count,
        "columns": columns,
        "sample": sample
    }

def get_columns() -> list:
    """Return the column names of the campaigns table."""
    conn = get_connection()
    try:
        cursor = conn.execute("PRAGMA table_info(campaigns)")
        columns = [row[1] for row in cursor.fetchall()]
        return columns
    except Exception:
        return []
    finally:
        conn.close()

def get_table_exists() -> bool:
    """Check if the campaigns table exists and has data."""
    conn = get_connection()
    try:
        cursor = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='campaigns'"
        )
        if cursor.fetchone() is None:
            return False
        cursor = conn.execute("SELECT COUNT(*) FROM campaigns")
        count = cursor.fetchone()[0]
        return count > 0
    except Exception:
        return False
    finally:
        conn.close()

def get_summary_stats() -> dict:
    """Get high-level summary stats for the dashboard cards."""
    conn = get_connection()
    try:
        stats = {}
        
        # Helper to get first item safely
        def safe_get(query, default=0):
            try:
                cursor = conn.execute(query)
                res = cursor.fetchone()
                if res and res[0] is not None:
                    return res[0]
                return default
            except Exception:
                return default

        stats["total_revenue"] = round(float(safe_get("SELECT SUM(Revenue) FROM campaigns")), 2)
        stats["total_conversions"] = int(safe_get("SELECT SUM(Conversions) FROM campaigns"))
        stats["avg_roi"] = round(float(safe_get("SELECT AVG(ROI) FROM campaigns")), 2)
        stats["total_campaigns"] = int(safe_get("SELECT COUNT(*) FROM campaigns"))

        # Top Channel by Revenue
        try:
            cursor = conn.execute(
                "SELECT Channel_Used, SUM(Revenue) as total_rev FROM campaigns GROUP BY Channel_Used ORDER BY total_rev DESC LIMIT 1"
            )
            result = cursor.fetchone()
            stats["top_channel"] = result[0] if result and result[0] else "N/A"
        except Exception:
            stats["top_channel"] = "N/A"

        return stats
    except Exception as e:
        return {
            "total_revenue": 0,
            "total_conversions": 0,
            "avg_roi": 0,
            "total_campaigns": 0,
            "top_channel": "N/A",
            "error": str(e)
        }
    finally:
        conn.close()
