# Smart_Spend

Personal expense tracking and spending analytics application built with FastAPI, MySQL, a Python ETL pipeline, and a vanilla HTML/CSS/JavaScript frontend.

## Project Structure

- `backend/` — FastAPI application (`main.py`, `database.py`, `models.py`), SQLAlchemy models, Pydantic schemas, routers (`users`, `categories`, `expenses`, `dashboard`), security helpers, and `requirements.txt`.
- `ETL/` — Data extraction, validation, transformation, and analytics scripts (`extract.py`, `transform.py`, `pipeline.py`, `db_connection.py`).
- `frontend/` — Web interface (`index.html`, `script.js`, `style.css`).

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, PyMySQL, python-dotenv, Passlib / Python-JOSE
- **Data / ETL:** Pandas, MySQL Connector
- **Frontend:** HTML, CSS, JavaScript

## Setup & Run Locally

### 1. Environment Variables
Create a `.env` file in `backend/` (and in `ETL/` if running ETL scripts standalone) with your MySQL credentials:

```env
DB_PASSWORD=your_mysql_password
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at `[http://127.0.0.1:8000](http://127.0.0.1:8000)`.

### 3. Frontend
Open `frontend/index.html` using Live Server (or any static HTTP server) while the backend server is running.

### 4. ETL Pipeline
Run scripts inside `ETL/` to extract expenses from MySQL and generate validation and spending summaries (`pipeline.py`, `transform.py`).
