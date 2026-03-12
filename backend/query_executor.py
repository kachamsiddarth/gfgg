import sqlite3
import re
from database import get_connection


def execute_query(sql: str) -> dict:
    """
    Execute a SQL query and return results as list of dicts.
    Only allows SELECT statements for safety.
    """
    # Safety check - only allow SELECT
    clean_sql = sql.strip().upper()
    if not clean_sql.startswith("SELECT"):
        return {
            "success": False,
            "data": [],
            "error": "Only SELECT queries are allowed."
        }

    # Block dangerous keywords
    dangerous = ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "CREATE", "EXEC", "TRUNCATE"]
    for keyword in dangerous:
        if keyword in clean_sql and keyword != clean_sql.split()[0]:
            return {
                "success": False,
                "data": [],
                "error": f"Query contains forbidden keyword: {keyword}"
            }

    conn = get_connection()
    try:
        cursor = conn.execute(sql)
        columns = [description[0] for description in cursor.description]
        rows = cursor.fetchall()

        data = []
        for row in rows:
            data.append(dict(zip(columns, row)))

        return {
            "success": True,
            "data": data,
            "columns": columns,
            "row_count": len(data)
        }
    except Exception as e:
        return {
            "success": False,
            "data": [],
            "error": str(e)
        }
    finally:
        conn.close()


def suggest_chart_type(sql: str, columns: list, data: list) -> dict:
    """
    Suggest the best chart type based on query structure and data.
    Returns: {"chart_type": str, "x_key": str, "y_keys": list}
    """
    sql_upper = sql.upper()

    # Detect aggregation
    has_group_by = "GROUP BY" in sql_upper
    has_sum = "SUM(" in sql_upper
    has_count = "COUNT(" in sql_upper
    has_avg = "AVG(" in sql_upper
    has_aggregation = has_sum or has_count or has_avg

    if not data or not columns:
        return {"chart_type": "bar", "x_key": "", "y_keys": []}

    # Identify column types from data
    first_row = data[0]
    numeric_cols = []
    string_cols = []
    date_cols = []

    for col in columns:
        val = first_row.get(col)
        if val is None:
            continue
        if isinstance(val, (int, float)):
            numeric_cols.append(col)
        elif isinstance(val, str):
            # Check if date-like
            if re.match(r'\d{4}[-/]\d{2}', str(val)) or 'date' in col.lower():
                date_cols.append(col)
            else:
                string_cols.append(col)

    # Also check column names for date hints
    for col in columns:
        if 'date' in col.lower() and col not in date_cols:
            date_cols.append(col)
            if col in string_cols:
                string_cols.remove(col)

    num_rows = len(data)

    # Decision logic
    chart_type = "bar"
    x_key = ""
    y_keys = []

    if date_cols and numeric_cols:
        # Time series → Line chart
        chart_type = "line"
        x_key = date_cols[0]
        y_keys = numeric_cols[:3]
    elif len(numeric_cols) >= 2 and string_cols and has_group_by:
        # Multiple metrics grouped by category → Multi-bar or grouped bar
        chart_type = "bar"
        x_key = string_cols[0]
        y_keys = numeric_cols[:4]
    elif string_cols and numeric_cols and num_rows <= 8:
        # Few categories → Pie chart (if only one numeric)
        if len(numeric_cols) == 1:
            chart_type = "pie"
            x_key = string_cols[0]
            y_keys = numeric_cols
        else:
            chart_type = "bar"
            x_key = string_cols[0]
            y_keys = numeric_cols[:3]
    elif string_cols and numeric_cols:
        # Category comparison → Bar chart
        chart_type = "bar"
        x_key = string_cols[0]
        y_keys = numeric_cols[:3]
    elif numeric_cols and len(columns) >= 2:
        # Fallback: first col = x, rest = y
        x_key = columns[0]
        y_keys = numeric_cols[:3] if numeric_cols else columns[1:2]
    else:
        x_key = columns[0] if columns else ""
        y_keys = columns[1:2] if len(columns) > 1 else columns

    return {
        "chart_type": chart_type,
        "x_key": x_key,
        "y_keys": y_keys
    }
