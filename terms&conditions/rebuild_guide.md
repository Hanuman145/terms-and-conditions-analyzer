# Rebuilding the Terms & Conditions Analyzer

This guide details exactly how to build this full-stack application from scratch. It contains all the terminal commands, file placements, and execution steps used to create the project.

---

## Phase 1: The Backend (Python, FastAPI, Gemini RAG)

### 1. Folder Setup & Dependencies
Open your Command Prompt (CMD) in your root folder and create the backend directory:
```cmd
mkdir backend
cd backend
```

Create a file named `requirements.txt` inside the `backend` folder and add the following locked versions (to ensure stability with Python 3.12+):
```txt
fastapi==0.111.0
uvicorn==0.29.0
pydantic==2.8.2
pydantic-core==2.20.1
langchain==0.2.16
langchain-community==0.2.16
langchain-google-genai==1.0.8
langchain-text-splitters==0.2.4
langchain-core==0.2.43
faiss-cpu==1.8.0
pypdf==4.2.0
python-multipart==0.0.9
requests==2.33.1
python-dotenv==1.2.2
```

Install the dependencies:
```cmd
pip install -r requirements.txt
```

### 2. Environment Variables
Create a file named `.env` in the `backend` folder and add your Gemini API key:
```env
GOOGLE_API_KEY="your_api_key_here"
```

### 3. The Core RAG Pipeline
Create a file named `rag_pipeline.py` in the `backend` folder. This handles the LangChain extraction logic:
*(You can copy the code directly from the `rag_pipeline.py` file we built).*
- It uses `PyPDFLoader` to parse the PDFs.
- It uses `GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")` to convert text into vectors.
- It stores them in a temporary `FAISS` vector store.
- It queries the `ChatGoogleGenerativeAI(model="gemini-2.5-flash")` to extract Pros and Cons in JSON format.

### 4. The FastAPI Server
Create a file named `main.py` in the `backend` folder. This exposes the endpoints to the frontend:
*(You can copy the code directly from the `main.py` file we built).*
- It sets up `CORSMiddleware` so the React frontend can talk to it without security blocks.
- It creates two POST endpoints: `/analyze_text` and `/analyze_file`.
- It saves uploaded PDFs temporarily, passes them to `rag_pipeline.py`, and immediately deletes them to save space.

### 5. Running the Backend
From the `backend` directory, run:
```cmd
python -m uvicorn main:app --reload
```
*(Leave this terminal window open).*

---

## Phase 2: The Frontend (React, Vite, CSS)

### 1. Initializing the React App
Open a **new** Command Prompt window in your root folder (outside of `backend`).

Use Vite to scaffold a fast React application:
```cmd
npx -y create-vite@latest frontend --template react
```

Move into the new folder and install the Node packages:
```cmd
cd frontend
npm install
```

### 2. The User Interface (App.jsx)
Navigate to `frontend/src/` and replace the contents of `App.jsx` with the custom code we built.
- It uses `useState` to manage loading states and errors.
- It sets up an HTML5 drag-and-drop zone (`onDragOver`, `onDrop`) for PDFs.
- It uses the Javascript `fetch()` API to send data to `http://localhost:8000`.

### 3. Styling & Aesthetics (index.css)
Navigate to `frontend/src/` and replace `index.css` with our custom stylesheet.
- It imports Google Fonts (Inter, Outfit).
- It applies CSS custom properties (`--bg-gradient`, etc.) for dark mode aesthetics.
- It implements pure CSS "Glassmorphism" for the cards using `backdrop-filter: blur()`.
- It defines keyframe animations (`@keyframes slideUp`) for smooth loading.

### 4. Running the Frontend
From inside the `frontend` directory, run:
```cmd
node "node_modules\vite\bin\vite.js"
```
*(Note: We use this specific command instead of `npm run dev` to bypass a Windows bug caused by the `&` symbol in your folder name).*

---

## Summary of the Full Project Structure

If you retype everything correctly, your final folder structure should look exactly like this:

```text
terms&conditions/
│
├── backend/
│   ├── .env
│   ├── main.py
│   ├── rag_pipeline.py
│   └── requirements.txt
│
├── frontend/
│   ├── node_modules/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── start_backend.bat
└── start_frontend.bat
```
