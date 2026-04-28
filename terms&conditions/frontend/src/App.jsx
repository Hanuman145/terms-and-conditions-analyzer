import { useState, useRef } from 'react';
import './index.css';

function App() {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const API_URL = "http://localhost:8000";

  const handleAnalyzeText = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    
    try {
      const response = await fetch(`${API_URL}/analyze_text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Analysis failed');
      
      setResults(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeFile = async (selectedFile) => {
    if (!selectedFile) return;
    
    setLoading(true);
    setError(null);
    setResults(null);
    
    const formData = new FormData();
    formData.append('file', selectedFile);
    
    try {
      const response = await fetch(`${API_URL}/analyze_file`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Analysis failed');
      
      setResults(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      handleAnalyzeFile(droppedFile);
    } else {
      setError("Please drop a valid PDF file.");
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      handleAnalyzeFile(selectedFile);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Terms & Conditions Analyzer</h1>
        <p>Drop a PDF or paste the text to instantly reveal the hidden pros and cons.</p>
      </header>

      <main>
        <div className="input-section">
          {/* File Upload Zone */}
          <div 
            className="glass-card dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="application/pdf"
              onChange={handleFileSelect}
            />
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <h3>{file ? file.name : "Click or Drop PDF Here"}</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Only .pdf files are supported</p>
          </div>

          {/* Text Input Zone */}
          <div className="glass-card textarea-container">
            <textarea 
              placeholder="Or paste the terms and conditions text directly here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            ></textarea>
            <button 
              className="btn" 
              onClick={handleAnalyzeText}
              disabled={loading || !text.trim()}
            >
              {loading && !file ? <div className="loader"></div> : "Analyze Text"}
            </button>
          </div>
        </div>

        {/* Global Loading state for File drop */}
        {loading && file && (
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <div className="loader" style={{ margin: '0 auto', width: '40px', height: '40px', borderWidth: '4px' }}></div>
            <p style={{ marginTop: '1rem', color: 'var(--accent-secondary)' }}>Analyzing PDF with Gemini...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="glass-card" style={{ marginTop: '2rem', borderLeft: '4px solid var(--con-color)' }}>
            <p style={{ color: 'var(--con-color)' }}>{error}</p>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="results-section" style={{ marginTop: '3rem' }}>
            <div className="glass-card result-card pros-card">
              <h2>Pros & Protections</h2>
              <ul className="result-list">
                {results.pros?.length > 0 ? (
                  results.pros.map((pro, idx) => <li key={idx}>{pro}</li>)
                ) : (
                  <li>No notable pros identified.</li>
                )}
              </ul>
            </div>

            <div className="glass-card result-card cons-card">
              <h2>Cons & Risks</h2>
              <ul className="result-list">
                {results.cons?.length > 0 ? (
                  results.cons.map((con, idx) => <li key={idx}>{con}</li>)
                ) : (
                  <li>No notable cons identified.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
