# AI Conversational Business Intelligence Dashboard

A futuristic, voice-enabled BI dashboard where executives ask questions in plain English and get instant charts, insights, and narration — like talking to a data analyst.

![Python](https://img.shields.io/badge/Python-FastAPI-blue)
![React](https://img.shields.io/badge/React-Vite-purple)
![AI](https://img.shields.io/badge/AI-Google%20Gemini-orange)

---

## Features

- **Natural Language Queries** — Ask questions like *"Show revenue by channel"*
- **Voice Input** — Speak your questions using the microphone button
- **AI SQL Generation** — Gemini converts questions to SQL automatically
- **Dynamic Charts** — Auto-selects bar/line/pie charts based on data
- **AI Narration** — "Call the Analyst" button speaks insights aloud
- **Follow-up Conversations** — Ask follow-ups to drill down
- **Executive Dashboard Cards** — Revenue, Conversions, ROI at a glance
- **Session Summary** — Generate and export PDF/text summaries
- **SQL Transparency** — View generated SQL for every query
- **Smart Error Handling** — Refuses off-topic questions gracefully

---

## Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Frontend  | React, Vite, TailwindCSS v3  |
| Charts    | Chart.js + react-chartjs-2   |
| Animation | Framer Motion                |
| Backend   | Python FastAPI                |
| AI        | Google Gemini 1.5 Flash       |
| Database  | SQLite                        |
| Voice     | Web Speech API (browser)      |
| Export    | jsPDF                         |

---

## Quick Setup

### Prerequisites

- **Node.js** 18+
- **Python** 3.9+
- **Google Gemini API Key** — [Get one here](https://aistudio.google.com/app/apikey)

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Set your Gemini API key
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Start the server
python main.py
```

Backend runs at `http://localhost:8000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

### 3. Use the App

1. Open `http://localhost:5173` in your browser
2. **Upload your CSV** — drag & drop the marketing campaign CSV file
3. **Ask questions** — type or use the mic button:
   - *"Show revenue by marketing channel"*
   - *"Compare ROI across campaign types"*
   - *"Which customer segment generates the highest revenue?"*
4. **Call the Analyst** — click 📞 for AI narration
5. **Export Summary** — click the summary icon for a PDF report

---

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI routes
│   ├── database.py          # SQLite + CSV loading
│   ├── llm_service.py       # Gemini AI integration
│   ├── query_executor.py    # SQL execution + chart logic
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main layout
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Dark glassmorphism theme
│   │   └── components/
│   │       ├── ChatPanel.jsx       # Chat interface
│   │       ├── Dashboard.jsx       # Metric cards + chart display
│   │       ├── ChartRenderer.jsx   # Chart.js renderer
│   │       ├── VoiceButton.jsx     # Speech-to-text mic
│   │       ├── AssistantAvatar.jsx # AI avatar with TTS
│   │       ├── UploadScreen.jsx    # CSV upload screen
│   │       └── SummaryExport.jsx   # PDF/text export
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
```

---

## API Endpoints

| Method | Endpoint        | Description                     |
|--------|-----------------|---------------------------------|
| POST   | `/upload-csv`   | Upload CSV file                 |
| POST   | `/query`        | Natural language → SQL → charts |
| GET    | `/stats`        | Dashboard summary stats         |
| GET    | `/columns`      | Available table columns         |
| POST   | `/summary`      | Generate session summary        |
| GET    | `/health`       | Health check                    |

---

## Example Queries

1. *"Show revenue by marketing channel"*
2. *"Compare ROI across campaign types"*
3. *"Show clicks, leads and conversions over time"*
4. *"Which customer segment generates the highest revenue?"*
5. *"Filter results to Hindi campaigns"*
6. *"Show top 5 campaigns by conversions"*
