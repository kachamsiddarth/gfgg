from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

from database import init_db, load_csv_from_bytes, get_columns, get_table_exists, get_summary_stats, clear_database
from llm_service import generate_sql, generate_insights, generate_summary
from query_executor import execute_query, suggest_chart_type

app = FastAPI(title="AI BI Dashboard API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB on startup
@app.on_event("startup")
def startup():
    init_db()


# --- Models ---

class QueryRequest(BaseModel):
    question: str
    conversation_history: Optional[list] = None

class SummaryRequest(BaseModel):
    conversation_history: list


# --- Routes ---

@app.get("/health")
def health_check():
    return {"status": "ok", "data_loaded": get_table_exists()}


@app.post("/reset-data")
def reset_data():
    """Wipe all loaded data."""
    success = clear_database()
    return {"success": success}


@app.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    """Upload a CSV file and load it into the database."""
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    try:
        contents = await file.read()
        result = load_csv_from_bytes(contents, file.filename)
        stats = get_summary_stats()
        return {
            "success": True,
            "message": f"Successfully loaded {result['row_count']} rows with {len(result['columns'])} columns.",
            "row_count": result["row_count"],
            "columns": result["columns"],
            "sample": result["sample"],
            "stats": stats
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error loading CSV: {str(e)}")


@app.post("/query")
async def query_data(request: QueryRequest):
    """Process a natural language question and return data + charts + insights."""
    # Check if data is loaded
    if not get_table_exists():
        raise HTTPException(
            status_code=400,
            detail="No data loaded. Please upload a CSV file first."
        )

    columns = get_columns()
    if not columns:
        raise HTTPException(status_code=500, detail="Could not read database schema.")

    # Step 1: Generate SQL from natural language
    llm_result = generate_sql(
        request.question,
        columns,
        request.conversation_history
    )

    if not llm_result.get("is_relevant"):
        return {
            "success": True,
            "is_relevant": False,
            "message": llm_result.get("message", "Question not relevant to dataset."),
            "sql": "",
            "data": [],
            "chart": None,
            "insights": llm_result.get("message", "")
        }

    sql = llm_result.get("sql", "")
    if not sql:
        return {
            "success": False,
            "message": "Could not generate a valid SQL query.",
            "sql": "",
            "data": [],
            "chart": None,
            "insights": ""
        }

    # Step 2: Execute SQL
    query_result = execute_query(sql)

    if not query_result["success"]:
        return {
            "success": False,
            "message": f"Query execution error: {query_result.get('error', 'Unknown error')}",
            "sql": sql,
            "data": [],
            "chart": None,
            "insights": ""
        }

    data = query_result["data"]
    result_columns = query_result.get("columns", [])

    # Step 3: Suggest chart type
    chart_info = suggest_chart_type(sql, result_columns, data)

    # Step 4: Generate insights
    insights = generate_insights(request.question, data, sql, result_columns)

    return {
        "success": True,
        "is_relevant": True,
        "message": llm_result.get("message", ""),
        "sql": sql,
        "data": data,
        "chart": chart_info,
        "insights": insights,
        "row_count": len(data)
    }


@app.get("/stats")
def get_stats():
    """Get dashboard summary statistics."""
    if not get_table_exists():
        raise HTTPException(status_code=400, detail="No data loaded.")
    return get_summary_stats()


@app.get("/columns")
def get_table_columns():
    """Get available columns."""
    if not get_table_exists():
        raise HTTPException(status_code=400, detail="No data loaded.")
    return {"columns": get_columns()}


@app.post("/summary")
async def create_summary(request: SummaryRequest):
    """Generate an end-of-session executive summary."""
    summary = generate_summary(request.conversation_history)
    return {"summary": summary}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
