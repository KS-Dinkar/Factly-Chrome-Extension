Gemini Fact-Check Chrome Extension
==================================

A browser extension that allows users to fact-check selected text on any webpage using a "Two-Pass" verification system powered by Google Gemini and Google Search Grounding.

Project Architecture
--------------------

The project is split into two main components:

1.  **Extension\_Backend**: A FastAPI server that handles the GenAI logic, manages a SQLite database for user credits (verifications), and interfaces with the Gemini API.
    
2.  **Extension\_Code**: The Chrome Extension (Manifest V3) frontend, including a side panel UI and background service workers to handle context menu interactions.
    

Key Features
------------

*   **Two-Pass Verification**:
    
    *   **Pass 1 (Researcher)**: Uses gemini-2.5-flash with Google Search to identify claims and gather reputable sources.
        
    *   **Pass 2 (Formatter)**: Uses gemini-2.5-flash-lite to structure the research into a clean JSON report with verdicts (True/False/Mixed) and confidence scores.
        
*   **Credit System**: Users start with 5 verification credits. Credits are deducted upon successful verification and managed via a local SQLite database.
    
*   **Side Panel Integration**: Results are displayed in the Chrome side panel for a non-intrusive user experience.
    
*   **Source Grounding**: Links to the original sources found by Google Search are provided for every claim.
    

Tech Stack
----------

*   **Backend**: Python, FastAPI, SQLAlchemy (SQLite), Pydantic, Google GenAI SDK.
    
*   **Frontend**: HTML5, CSS3, JavaScript (Chrome Extension API V3).
    

Setup Instructions
------------------

### 1\. Backend Setup

1.  cd Extension\_Backend
    
2.  pip install fastapi uvicorn sqlalchemy google-genai pydantic
    
3.  **Configure API Key**:Open genai.py and replace "Add\_Your\_Own" with your actual Google Gemini API Key.
    
4.  python init\_db.py
    
5.  uvicorn main:app --reloadThe server will run at http://127.0.0.1:8000.
    

### 2\. Chrome Extension Setup

1.  Open Chrome and navigate to chrome://extensions/.
    
2.  Enable **Developer mode** (toggle in the top right).
    
3.  Click **Load unpacked**.
    
4.  Select the Extension\_Code folder from your local machine.
    
5.  Ensure the hello\_extensions.png icon exists in the folder (or provide a placeholder).
    

Usage
-----

1.  Go to any website and **highlight a paragraph or sentence**.
    
2.  **Right-click** the highlighted text.
    
3.  Select **Verify** from the context menu.
    
4.  The Chrome **Side Panel** will automatically open.
    
5.  Wait for the loader ("Verifying claims...") to finish.
    
6.  Review the breakdown of claims, verdicts, and source links.
    

File Structure
--------------

### Backend (Extension\_Backend/)

*   main.py: Entry point for FastAPI, defines endpoints (/verify, /verifications).
    
*   genai.py: Core logic for the Two-Pass Gemini verification and Search grounding.
    
*   models.py: SQLAlchemy database models for Users.
    
*   db.py: Database engine and session configuration.
    
*   verifications.py: Logic for managing user credits and database transactions.
    
*   init\_db.py: Script to create the SQLite database tables.
    

### Extension (Extension\_Code/)

*   manifest.json: Extension configuration (permissions, background scripts, side panel).
    
*   sample.js: Background service worker that handles the context menu and API calls.
    
*   popup.js: UI logic for hello.html (renders results and syncs credits).
    
*   hello.html: The main UI for the side panel.
    

Troubleshooting
---------------

*   **Insufficient Credits**: If the side panel shows an error about credits, you can manually reset a user's credits by modifying app.db or using the need\_to\_be\_deleted.py script as a template for database manipulation.
    
*   **API Errors**: Ensure your Gemini API key is valid and has access to the gemini-2.5-flash models.
    
*   **CORS Issues**: The extension includes host\_permissions for 127.0.0.1, ensure the FastAPI server is running on that specific host.
