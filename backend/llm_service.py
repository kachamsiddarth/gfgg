import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini SDK
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

def call_gemini_with_fallback(prompt):
    """Call Gemini with the specific models available on this account."""
    models_to_try = [
        "gemini-2.0-flash",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-2.0-pro-exp-02-05", # New pro experimental
        "gemini-flash-latest"
    ]
    
    last_error = None
    for model_name in models_to_try:
        try:
            m = genai.GenerativeModel(model_name)
            response = m.generate_content(prompt)
            return response.text
        except Exception as e:
            last_error = e
            error_str = str(e).lower()
            
            # If it's a 429 (quota), we continue to the next model 
            # instead of raising, as different models have different quotas.
            if "429" in error_str or "quota" in error_str or "exhausted" in error_str:
                print(f"Quota hit for {model_name}. Attempting next model...")
                continue
                
            # If it's a 404, we try the next one
            if "404" in error_str or "not found" in error_str:
                continue
            
            # For other errors, we also try to fallback
            continue
            
    raise last_error if last_error else Exception("All Gemini models failed (likely all quotas exhausted).")

def generate_sql(question: str, columns: list, conversation_history: list = None) -> dict:
    """
    Use Gemini to convert a natural language question into a SQL query.
    Returns: {"sql": str, "is_relevant": bool, "message": str}
    """
    columns_str = ", ".join(columns)

    history_context = ""
    if conversation_history:
        recent = conversation_history[-6:]  # last 3 exchanges
        history_parts = []
        for msg in recent:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if msg.get("sql"):
                history_parts.append(f"{role}: {content}\nSQL used: {msg['sql']}")
            else:
                history_parts.append(f"{role}: {content}")
        history_context = f"""
Previous conversation context:
{chr(10).join(history_parts)}
"""

    prompt = f"""You are a SQL expert working with a SQLite database containing a table called "campaigns" with marketing campaign data.
    
    The table has these columns: {columns_str}

    NOTE: If this is the Nykaa dataset, the following columns are expected: 
    Campaign_ID, Campaign_Type, Target_Audience, Duration, Channel_Used, Impressions, Clicks, Leads, Conversions, Revenue, Acquisition_Cost, ROI, Language, Engagement_Score, Customer_Segment, Date
    
    If the detected columns ({columns_str}) seem to have binary garbage or are "Unnamed", try to map the user's request to the expected Nykaa columns above.

    {history_context}
 Rules:
    1. ONLY generate SQL queries for questions related to marketing campaign data.
    2. If the question is NOT related to marketing campaigns or the dataset, respond with EXACTLY this JSON:
       {{"is_relevant": false, "sql": "", "message": "This question is not related to the dataset. Please ask questions about marketing campaign performance."}}
    3. Do NOT answer general knowledge questions.
    4. Do NOT fabricate data or numbers.
    5. ONLY use the columns listed above. If a user asks about a column that doesn't exist, respond with:
       {{"is_relevant": false, "sql": "", "message": "This dataset does not contain that data. Available fields include: {columns_str}"}}
    6. Generate ONLY SELECT statements. Never generate INSERT, UPDATE, DELETE, DROP, or any data-modifying queries.
    7. Keep the SQL simple and efficient.
    8. For time-based queries, use the Date column.
    9. If this is a follow-up query (like "filter", "now show", "drill down"), use the conversation context to build upon the previous query.

    User question: "{question}"

    Respond with ONLY a JSON object in this exact format (no markdown, no code blocks):
    {{"is_relevant": true, "sql": "SELECT ...", "message": "Description of what this query does"}}
    """

    try:
        text = call_gemini_with_fallback(prompt)
        text = text.strip()

        # Clean markdown code blocks if present
        text = re.sub(r'^```json\s*', '', text)
        text = re.sub(r'^```\s*', '', text)
        text = re.sub(r'\s*```$', '', text)
        text = text.strip()

        result = json.loads(text)
        return result
    except json.JSONDecodeError:
        # Try to extract SQL from the response
        sql_match = re.search(r'SELECT\s+.+?;', text, re.IGNORECASE | re.DOTALL)
        if sql_match:
            return {
                "is_relevant": True,
                "sql": sql_match.group(0),
                "message": "Query generated successfully."
            }
        return {
            "is_relevant": False,
            "sql": "",
            "message": "I had trouble understanding that question. Could you please rephrase it?"
        }
    except Exception as e:
        return {
            "is_relevant": False,
            "sql": "",
            "message": f"Error generating query: {str(e)}"
        }


def generate_insights(question: str, data: list, sql: str, columns: list) -> str:
    """
    Use Gemini to generate conversational insights about the query results.
    """
    if not data:
        return "The query returned no results. Try adjusting your question."

    # Limit data sent to LLM
    data_preview = data[:50] if len(data) > 50 else data
    data_str = json.dumps(data_preview, indent=2, default=str)

    prompt = f"""You are an elite strategic business consultant delivering high-impact insights to a Chief Executive Officer.

The executive's inquiry: "{question}"

Technical context (SQL performed):
{sql}

Dataset Snapshot:
{data_str}

Total Record Count: {len(data)}

Perspective: 
Deliver a sophisticated, executive-level narrative that synthesizes these results. Focus on strategic implications rather than just reciting numbers.
- Use precise, professional vocabulary (e.g., "pivotal," "stagnating," "exponentially," "divergent").
- Identify non-obvious correlations or trends within the data.
- Ensure the flow is natural and authoritative.
- Maintain a length of 3-5 concise, information-dense sentences.
- Avoid markdown. Provide ONLY the narrative text.
- Crucially: Do NOT use formulaic openings like "Based on the data" or "The results show". Start directly with the core insight or a strategic observation.
"""

    try:
        text = call_gemini_with_fallback(prompt)
        return text.strip()
    except Exception as e:
        return f"I found {len(data)} results for your query, but had trouble generating a detailed analysis."


def generate_summary(conversation_history: list) -> str:
    """
    Generate an end-of-session summary with key insights and recommendations.
    """
    if not conversation_history:
        return "No conversation history to summarize."

    history_str = ""
    for msg in conversation_history:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        history_str += f"{role.upper()}: {content}\n"

    prompt = f"""You are a top-tier management consultant drafting a post-session strategic briefing for a leadership team.

Review of the analytical discourse:
{history_str}

Synthesize this session into a high-level strategic executive summary with the following distinct sections:

STRATEGIC SYNOPSIS:
- Synthesize the 3-5 most critical discoveries into a coherent narrative of the current state.

PERFORMANCE FRONTIERS:
- Identify the primary engines of growth or efficiency (campaigns, channels, or segments).

ROI & FISCAL EFFICIENCY:
- Detail performance metrics with specific emphasis on ROI optimization and capital allocation.

ACTIONABLE ROADMAP:
- Provide 3-4 high-priority strategic recommendations derived directly from the analytical findings.

Tone Requirements:
- Clinical, professional, and forward-looking.
- Avoid hyperbole; favor data-backed precision.
- Use bullet points for readability.
"""

    try:
        text = call_gemini_with_fallback(prompt)
        return text.strip()
    except Exception as e:
        return f"Unable to generate summary: {str(e)}"
