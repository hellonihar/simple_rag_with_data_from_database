from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import sqlite3
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="Employee Management API")

# Database initialization
DB_FILE = "employees.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            salary REAL NOT NULL,
            department TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# Pydantic models
class EmployeeCreate(BaseModel):
    name: str
    salary: float
    department: str

class Employee(EmployeeCreate):
    id: int

class ChatMessage(BaseModel):
    message: str

# API Endpoints
@app.get("/api/employees", response_model=List[Employee])
def get_employees():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM employees ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.post("/api/employees", response_model=Employee)
def create_employee(emp: EmployeeCreate):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO employees (name, salary, department) VALUES (?, ?, ?)",
        (emp.name, emp.salary, emp.department)
    )
    conn.commit()
    emp_id = cursor.lastrowid
    conn.close()
    return {**emp.model_dump(), "id": emp_id}

@app.put("/api/employees/{emp_id}", response_model=Employee)
def update_employee(emp_id: int, emp: EmployeeCreate):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE employees SET name=?, salary=?, department=? WHERE id=?",
        (emp.name, emp.salary, emp.department, emp_id)
    )
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Employee not found")
    conn.commit()
    conn.close()
    return {**emp.model_dump(), "id": emp_id}

@app.delete("/api/employees/{emp_id}")
def delete_employee(emp_id: int):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM employees WHERE id=?", (emp_id,))
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Employee not found")
    conn.commit()
    conn.close()
    return {"message": "Employee deleted successfully"}

@app.post("/api/chat")
def chat_with_bot(chat: ChatMessage):
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM employees")
    rows = cursor.fetchall()
    conn.close()
    
    context = "Employee Data:\n"
    if not rows:
        context += "No employees found in the database.\n"
    else:
        for row in rows:
            context += f"- {row['name']} (Dept: {row['department']}, Salary: ${row['salary']:,.2f})\n"
            
    prompt = f"{context}\nUser Question: {chat.message}\nAnswer the user's question accurately based ONLY on the data provided above. Be concise, professional, and friendly."

    api_key = os.environ.get("GROQ_API_KEY")
    if api_key:
        try:
            from groq import Groq
            client = Groq(api_key=api_key)
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": "You are a helpful Nexus HR assistant. You only answer based on the provided employee context."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=500
            )
            return {"reply": completion.choices[0].message.content}
        except Exception as e:
            return {"reply": f"[Error connecting to Groq]: {str(e)}"}
    else:
        return {"reply": f"I received your question: '{chat.message}'. Currently, the directory has {len(rows)} employees. Please set the GROQ_API_KEY environment variable to enable my AI capabilities!"}

# Ensure static directory exists
os.makedirs("static", exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/", response_class=HTMLResponse)
def serve_index():
    with open("static/index.html", "r", encoding="utf-8") as f:
        return f.read()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
