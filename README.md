# Traycer Lite — Full Prototype
# set OPENAI_API_KEY in .env
npm install
npm run dev
```
This starts a server (default `http://localhost:4000`) with an endpoint `/api/generate-plan` and `/api/execute-step`.


### 2) Frontend (UI)
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
Open `http://localhost:5173` and use the UI. The UI will call the backend LLM proxy to generate plans and execute steps.


### 3) VS Code extension (optional)
- Build the frontend: `cd frontend && npm run build` (produces `dist/`)
- Open `vscode-extension` in VS Code and press F5 to run the extension in an Extension Development Host. The extension will load the `frontend/dist` into a WebView.




/* ---------------- frontend/package.json ---------------- */