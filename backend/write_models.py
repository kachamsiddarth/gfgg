import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

with open("models_list.txt", "w") as f:
    f.write(f"API KEY: {api_key[:8]}...{api_key[-4:]}\n")
    try:
        for m in genai.list_models():
            if "generateContent" in m.supported_generation_methods:
                f.write(f"AVAILABLE: {m.name}\n")
    except Exception as e:
        f.write(f"ERROR: {e}\n")
