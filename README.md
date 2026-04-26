# Nexus HR - Employee Management System

Welcome to the **Nexus HR**, a modern, premium web application built to manage employee data (names, salaries, departments) seamlessly. This application features a beautiful glassmorphism dashboard and a smart AI-powered assistant that can answer questions about your employees!

## 🚀 Features

- **Employee Directory**: Easily add, edit, and delete employee records.
- **Premium UI**: Designed with smooth animations, dynamic background blobs, and dark mode aesthetics.
- **Database Persistence**: Powered by a robust SQLite database out of the box.
- **AI Chatbot (Nexus Assistant)**: A floating assistant widget that uses the Groq API (`llama-3.1-8b-instant` model) to let you query the employee data using natural language (e.g. *"Who has the highest salary?"*).

---

## 🛠️ Prerequisites

Make sure you have the following installed on your system:
- **Python 3.8+**
- **uv** (An extremely fast Python package and environment manager)

## 📦 Setup & Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd path/to/simple_rag_with_database
   ```

2. **Set up the virtual environment & install dependencies:**
   The project uses `uv` for dependency management. Install the required packages by running:
   ```bash
   uv venv
   uv pip install fastapi uvicorn pydantic groq python-dotenv
   ```

3. **Configure Environment Variables:**
   To enable the Nexus Assistant chatbot, create a `.env` file in the root of the project and add your Groq API key:
   ```env
   GROQ_API_KEY=your_actual_api_key_here
   ```
   *(If you don't add the key, the application will still work, but the chatbot will remind you to set it up!)*

---

## 🏃‍♂️ Running the Application

Start the FastAPI server by running:
```bash
uv run src/main.py
```

Once the server is running, you will see output like `Uvicorn running on http://0.0.0.0:8000`.

Open your web browser and navigate to:
**[http://localhost:8000](http://localhost:8000)**

---

## 💡 How to Use

### Managing Employees
- **Add Employee**: Fill in the required fields (Name, Salary, Department) on the left panel and click "Save Employee".
- **Edit Employee**: Click the pencil icon on an employee card to populate the form and edit their details.
- **Delete Employee**: Click the trash can icon on an employee card. 
- **Search**: Use the search bar in the Directory panel to instantly filter employees by name or department.

### Using the AI Assistant
1. Click the floating chat bubble icon in the bottom right corner of the dashboard.
2. Ask the assistant any questions related to the current employees. For example:
   - *"How many people are in the Engineering department?"*
   - *"What is the total payroll?"*
   - *"Does John work here?"*
3. The chatbot reads directly from your SQLite database to provide accurate, real-time answers using the Groq AI model!

---

## 📁 Project Structure

```text
simple_rag_with_database/
│
├── .env                # Environment variables (Add your GROQ_API_KEY here)
├── employees.db        # SQLite database file (Auto-generated on startup)
├── src/
│   └── main.py         # FastAPI backend server & API endpoints
│
└── static/             # Frontend static files
    ├── index.html      # Main dashboard HTML structure
    ├── style.css       # Premium CSS styles (glassmorphism, animations)
    └── app.js          # JavaScript logic for CRUD operations & Chatbot
```
