import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini SDK
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def get_best_model():
    """Discover the best available model to avoid 404s."""
    try:
        models = [m.name for m in genai.list_models() if "generateContent" in m.supported_generation_methods]
        
        # Priority list of models to look for
        priority = [
            "gemini-1.5-flash-latest",
            "gemini-1.5-flash",
            "gemini-2.0-flash-exp",
            "gemini-1.5-pro-latest",
            "gemini-1.5-pro",
            "gemini-pro"
        ]
        
        for p in priority:
            # Check for exact match or suffix match in the full model name (models/...)
            for m in models:
                if m.split("/")[-1] == p or m == p:
                    return genai.GenerativeModel(m)
        
        # Fallback to the first available gemini model
        for m in models:
            if "gemini" in m:
                return genai.GenerativeModel(m)
                
        # Hard fallback
        return genai.GenerativeModel("gemini-pro")
    except Exception:
        return genai.GenerativeModel("gemini-pro")

model = get_best_model()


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

For irrelevant questions:
{{"is_relevant": false, "sql": "", "message": "Explanation of why this cannot be answered"}}
"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()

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

    prompt = f"""You are a senior business analyst presenting findings to a C-suite executive.

The executive asked: "{question}"

The SQL query executed was:
{sql}

The results are:
{data_str}

Total rows returned: {len(data)}

Provide a clear, conversational insight summary. Be specific with numbers and percentages.
Format your response as a brief paragraph (3-5 sentences). 
Highlight the key takeaways and any notable trends or outliers.
Use a professional but conversational tone, as if you're briefing an executive.
Do NOT use markdown formatting. Just plain text.
Do NOT start with "Based on the data" - be more creative with your opening.
"""

    try:
        response = model.generate_content(prompt)
        return response.text.strip()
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

    prompt = f"""You are a senior business analyst writing an executive briefing summary.

Below is the conversation from a data analysis session:

{history_str}

Generate a professional executive summary with these sections:

KEY INSIGHTS:
- List the top 3-5 insights discovered

BEST PERFORMING AREAS:
- Highlight top campaigns, channels, or segments

ROI OBSERVATIONS:
- Any ROI-related findings

STRATEGIC RECOMMENDATIONS:
- 3-4 actionable recommendations based on the data

Keep it concise but comprehensive. Use specific numbers where available.
Format with clear headers and bullet points.
"""

    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Unable to generate summary: {str(e)}"
