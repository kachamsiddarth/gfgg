import sqlite3
import pandas as pd
import os

import re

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
    
    # Try different encodings and delimiters
    encodings_to_try = ['utf-8', 'iso-8859-1', 'cp1252', 'latin1']
    delimiters_to_try = [',', ';', '\t', '|']
    df = None
    
    # 1. SMART SEARCH: If this looks like a binary file (e.g. bplist), 
    # try to find the start of the actual CSV data by looking for known headers.
    target_header = b"Campaign_ID"
    header_index = file_bytes.find(target_header)
    
    # If found but not at start, slice it
    if header_index > 0:
        file_bytes = file_bytes[header_index:]
    
    for encoding in encodings_to_try:
        if df is not None: break
        for sep in delimiters_to_try:
            try:
                # Seek to start for each attempt
                file_buffer = io.BytesIO(file_bytes)
                df = pd.read_csv(file_buffer, encoding=encoding, sep=sep)
                
                # Basic validation: if we only have one column and it's a long string, likely wrong delimiter
                if df.shape[1] <= 1 and len(df) > 0:
                    first_col = str(df.columns[0])
                    if any(d in first_col for d in [',', ';', '\t']):
                        df = None
                        continue
                
                # If we successfully read it and have multiple columns, we're likely good
                if df.shape[1] > 1 or (df.shape[1] == 1 and len(df) > 0):
                    break
                else:
                    df = None
            except Exception:
                continue
            
    if df is None:
        raise ValueError("Could not parse the CSV file. Please ensure it is a valid CSV and is saved with a supported encoding (UTF-8 recommended).")

    # Clean column names and data
    try:
        df.columns = [str(col).strip().replace(" ", "_") for col in df.columns]
        
        # Replace NaNs with empty string or appropriate defaults
        df = df.replace({pd.NA: "", float('nan'): 0})
        
        # Ensure numeric columns are actually numeric where possible
        for col in df.columns:
            if df[col].dtype == object:
                try:
                    # Try to convert to numeric if it looks like numbers
                    sample_non_empty = df[col][df[col] != ""].head(10)
                    if len(sample_non_empty) > 0 and all(re.match(r'^-?\d*\.?\d*$', str(x)) for x in sample_non_empty):
                        df[col] = pd.to_numeric(df[col].replace("", 0))
                except:
                    pass

        # ensure row count is greater than 0
        if df.shape[0] == 0:
            raise ValueError("The CSV file appears to be empty.")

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
    except Exception as e:
        import traceback
        traceback.print_exc()
        if "ValueError" in str(type(e)):
            raise e
        raise ValueError(f"Error processing CSV data: {str(e)}")

def clear_database():
    """Wipe the campaigns table."""
    conn = get_connection()
    try:
        conn.execute("DROP TABLE IF EXISTS campaigns")
        conn.commit()
        return True
    except Exception:
        return False
    finally:
        conn.close()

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
            if result and len(result) > 0:
                stats["top_channel"] = result[0] if result[0] else "N/A"
            else:
                stats["top_channel"] = "N/A"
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
