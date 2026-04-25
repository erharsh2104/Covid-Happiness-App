# 🦠❤️ CovidHappiness — Global Analysis Dashboard

> An interactive full-stack web application that explores the relationship between **COVID-19 pandemic data** and **World Happiness Report indicators** across countries worldwide.

![Python](https://img.shields.io/badge/Python-3.9+-blue?logo=python)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/TailwindCSS-3.4-38BDF8?logo=tailwindcss)

---

## 📌 Table of Contents

- [About the Project](#about-the-project)
- [Key Insights](#key-insights)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Datasets](#datasets)
- [Features](#features)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Running the Project](#running-the-project)
- [Pushing to GitHub](#pushing-to-github)
- [Author](#author)

---

## 📖 About the Project

This project investigates the question:

> **"Did countries with higher happiness scores fare better during the COVID-19 pandemic?"**

It combines three real-world datasets — daily COVID-19 confirmed cases, daily deaths, and the World Happiness Report — to uncover correlations between a nation's happiness indicators (GDP, social support, life expectancy, freedom, generosity, corruption) and its pandemic outcomes.

The result is a full-stack interactive dashboard with three views: **Overview**, **Analytics**, and **Data Explorer**.

---

## 📈 Key Insights

- The **United States and Western Europe** recorded the highest COVID-19 case and death counts (as of April 2020).
- **Nordic countries** (Finland, Denmark, Norway, etc.) consistently top happiness rankings but did not necessarily experience the worst COVID outcomes.
- **Correlation analysis** reveals no strong negative link between happiness and COVID impact — wealthier and happier nations often reported *more* cases, not fewer, likely due to better testing infrastructure.
- **Conclusion:** The hypothesis that "happier countries had better COVID-19 outcomes" is **not supported** by this dataset.

---

## 🗂️ Project Structure

```
covid_happiness_app/
│
├── repo/                                        # Original analysis (Jupyter-based)
│   ├── COVID19_Happiness_Analysis.ipynb         # Main Jupyter notebook
│   ├── analysis.py                              # Standalone Python analysis script
│   └── datasets/Datasets/
│       ├── covid19_Confirmed_dataset.csv
│       ├── covid19_deaths_dataset.csv
│       └── worldwide_happiness_report.csv
│
└── apps/covid_happiness/
    │
    ├── backend/                                 # Python data layer
    │   ├── main.py                              # All data functions (pandas/numpy)
    │   ├── server.py                            # FastAPI wrapper (local dev)
    │   └── requirements.txt
    │
    ├── frontend/                                # React + Vite web app
    │   ├── index.html                           # Entry point (injects __APP_CONFIG__)
    │   ├── vite.config.ts
    │   ├── tailwind.config.js
    │   ├── package.json
    │   └── src/
    │       ├── main.tsx                         # React root
    │       ├── App.tsx                          # App shell + navigation
    │       ├── api.ts                           # RPC client (talks to backend)
    │       ├── index.css
    │       ├── lib/
    │       │   └── utils.ts
    │       ├── features/
    │       │   ├── Overview.tsx                 # Summary stats & hero
    │       │   ├── Analytics.tsx                # Charts & correlation matrix
    │       │   └── DataExplorer.tsx             # Filterable data table
    │       └── components/ui/                   # Reusable UI components
    │           ├── button.tsx, card.tsx, badge.tsx
    │           ├── table.tsx, tabs.tsx, dialog.tsx
    │           ├── select.tsx, input.tsx, ...
    │
    ├── screenshots/                             # App screenshots
    └── logs/                                    # Dev server logs
```

---

## 🛠️ Tech Stack

### Backend
| Tool | Purpose |
|---|---|
| **Python 3.9+** | Core language |
| **pandas** | Data loading, cleaning, merging |
| **NumPy** | Numerical operations, correlation |
| **FastAPI** | HTTP server / RPC endpoint |
| **Uvicorn** | ASGI server for FastAPI |

### Frontend
| Tool | Purpose |
|---|---|
| **React 18** | UI framework |
| **TypeScript 5.3** | Type safety |
| **Vite 5** | Dev server & bundler |
| **Tailwind CSS 3.4** | Styling |
| **Recharts 2.10** | Charts & data visualizations |
| **Framer Motion** | Animations |
| **Lucide React** | Icons |
| **shadcn/ui** | UI component library |

### Analysis (Notebook)
| Tool | Purpose |
|---|---|
| **Jupyter Notebook** | Interactive analysis |
| **Matplotlib / Seaborn** | Static visualizations |

---

## 📊 Datasets

| Dataset | File | Description |
|---|---|---|
| COVID-19 Confirmed Cases | `covid19_Confirmed_dataset.csv` | Daily confirmed cases by country and date |
| COVID-19 Deaths | `covid19_deaths_dataset.csv` | Daily death counts by country and date |
| World Happiness Report | `worldwide_happiness_report.csv` | Happiness scores and sub-indicators per country |

### Happiness Indicators Included
- **Score** — Overall happiness score
- **GDP per capita**
- **Social support**
- **Healthy life expectancy**
- **Freedom to make life choices**
- **Generosity**
- **Perceptions of corruption**

---

## ✨ Features

### 🏠 Overview Tab
- Global summary stats: Total Cases, Total Deaths, Countries Tracked, Latest Date
- Hero section with visual introduction
- Navigation to other tabs

### 📊 Analytics Tab
- **Top Countries** bar chart — filter by Total Cases, Total Deaths, or Happiness Score
- **Correlation heatmap** — visualize relationships between all numeric indicators
- **Scatter plots** — happiness indicators vs COVID outcomes
- **Time series** — daily cases & deaths for any selected country

### 🔍 Data Explorer Tab
- Full merged dataset table (Happiness + COVID per country)
- Search and filter by country name
- Sortable columns
- Exportable data view

---

## 🔌 API Reference

The FastAPI backend exposes a single RPC endpoint:

```
POST http://localhost:8000/rpc
Content-Type: application/json

{ "func": "<function_name>", "args": { ... } }
```

### Available Functions

| Function | Args | Returns |
|---|---|---|
| `get_summary_stats` | — | `{ total_cases, total_deaths, num_countries, latest_date }` |
| `get_top_countries` | `metric` (str), `limit` (int) | Array of `{ country, value }` |
| `get_merged_data` | — | Array of country rows with all indicators |
| `get_correlation_matrix` | — | `{ columns: [], data: [[...]] }` |
| `get_time_series` | `country` (str) | Array of `{ date, cases, deaths }` |

#### `get_top_countries` metric options
- `"Total Cases"`
- `"Total Deaths"`
- `"Happiness Score"`

#### Example cURL
```bash
# Summary stats
curl -X POST http://localhost:8000/rpc \
  -H "Content-Type: application/json" \
  -d '{"func": "get_summary_stats"}'

# Top 5 countries by deaths
curl -X POST http://localhost:8000/rpc \
  -H "Content-Type: application/json" \
  -d '{"func": "get_top_countries", "args": {"metric": "Total Deaths", "limit": 5}}'

# Time series for India
curl -X POST http://localhost:8000/rpc \
  -H "Content-Type: application/json" \
  -d '{"func": "get_time_series", "args": {"country": "India"}}'
```

---

## ⚙️ Getting Started

### Prerequisites

- **Python 3.9+** — [Download](https://www.python.org/downloads/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **Git** — [Download](https://git-scm.com/)

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/erharsh2104/covid-happiness-dashboard.git
cd covid-happiness-dashboard
```

**2. Install Python dependencies**
```bash
pip install -r apps/covid_happiness/backend/requirements.txt
```

**3. Install Node dependencies**
```bash
cd apps/covid_happiness/frontend
npm install
cd ../../..
```

---

## 🚀 Running the Project

You need **two terminals** open, both from the project root.

### Terminal 1 — Start the Backend

```bash
uvicorn apps.covid_happiness.backend.server:app --reload --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
```

Verify it's working:
```bash
curl http://localhost:8000/health
# → {"status":"ok"}
```

### Terminal 2 — Start the Frontend

```bash
cd apps/covid_happiness/frontend
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

### Open the App

Navigate to **[http://localhost:5173](http://localhost:5173)** in your browser.

---

### Alternative: Run the Jupyter Notebook (standalone)

If you only want to explore the analysis without the web app:

```bash
pip install pandas numpy matplotlib seaborn jupyter
jupyter notebook repo/COVID19_Happiness_Analysis.ipynb
```

---

## 🐙 Pushing to GitHub

```bash
# 1. Create a .gitignore first
echo "node_modules/
__pycache__/
*.pyc
.env
.DS_Store
dist/
venv/" > .gitignore

# 2. Initialize git
git init
git add .
git commit -m "Initial commit: CovidHappiness Dashboard"

# 3. Connect to GitHub (create repo on github.com first)
git remote add origin https://github.com/erharsh2104/covid-happiness-dashboard.git
git branch -M main
git push -u origin main
```

---

## 👨‍💻 Author

**Harsh Tripathi**
- 🎓 B.Tech — Artificial Intelligence & Data Science, IIIT Raichur (Roll No: AD23B1021)
- 💻 GitHub: [@erharsh2104](https://github.com/erharsh2104)
- 🔬 Passionate about applied ML, data-driven insights, and building deployable AI systems

---

## 📄 License

This project is for academic and educational purposes.
