import os
import google.generativeai as genai
from dotenv import load_dotenv
import traceback

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
print(f"DEBUG: Using API Key: {api_key[:8]}...{api_key[-4:]}")

genai.configure(api_key=api_key)

print("DEBUG: Fetching models via genai.list_models()...")
try:
    available = []
    for m in genai.list_models():
        available.append(m.name)
        print(f"FOUND: {m.name} (Methods: {m.supported_generation_methods})")
    
    if not available:
        print("NO MODELS FOUND! This usually means the API key is restricted or the service is not enabled for this project.")
except Exception as e:
    print("LIST_MODELS_FAILED")
    traceback.print_exc()

# Test a direct call to gemini-1.5-flash
print("\nDEBUG: Testing direct call to gemini-1.5-flash...")
try:
    m = genai.GenerativeModel("gemini-1.5-flash")
    resp = m.generate_content("ping")
    print(f"SUCCESS (1.5-flash): {resp.text}")
except Exception as e:
    print(f"FAILED (1.5-flash): {e}")

# Test a direct call to gemini-pro
print("\nDEBUG: Testing direct call to gemini-pro...")
try:
    m = genai.GenerativeModel("gemini-pro")
    resp = m.generate_content("ping")
    print(f"SUCCESS (gemini-pro): {resp.text}")
except Exception as e:
    print(f"FAILED (gemini-pro): {e}")
