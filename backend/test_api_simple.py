import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

models = ["gemini-1.5-flash", "models/gemini-1.5-flash", "gemini-pro", "models/gemini-pro"]

for m_name in models:
    print(f"\nTESTING: {m_name}")
    try:
        m = genai.GenerativeModel(m_name)
        resp = m.generate_content("hello")
        print(f"SUCCESS {m_name}: {resp.text[:50]}...")
    except Exception as e:
        print(f"FAILED {m_name}: {e}")
