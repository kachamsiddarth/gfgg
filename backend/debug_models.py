import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

print("DEBUG: Fetching models...")
try:
    for m in genai.list_models():
        print(f"MODEL: {m.name}")
except Exception as e:
    print(f"LIST_MODELS_ERROR: {e}")
