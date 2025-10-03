# Traycer Lite — AI Planning & Execution App

Traycer Lite is a lightweight prototype application that uses LLMs (Hugging Face GPT models) to generate stepwise plans from prompts, execute steps, generate artifacts, and provide AI-powered insights like sub-steps, suggestions, and artifact summaries.

---

## Repo Structure

```
/
├─ README.md
├─ frontend/           # React + Vite app (Traycer UI)
│  ├─ package.json
│  ├─ vite.config.ts
│  ├─ tsconfig.json
│  ├─ src/
│  │  ├─ main.tsx
│  │  ├─ App.tsx
│  │  └─ styles.css
│  └─ .env.local.example
├─ backend/            # Node + Express server for LLM API proxy
│  ├─ package.json
│  ├─ tsconfig.json
│  │  ├─ src/
│  │  │  ├─ index.ts
│  │  │  └─ huggingfaceClient.ts
│  └─ .env.example
├─ vscode-extension/   # Minimal VS Code extension hosting the built frontend in a WebView
│  ├─ package.json
│  ├─ tsconfig.json
│  └─ src/extension.ts
└─ .github/workflows/ci.yml
```

---

## Features

- Enter an assessment prompt to generate a **stepwise plan**.
- Execute each step via an **LLM backend**.
- Generate and view **artifacts** for each step.
- AI-powered functionality:
  - **Sub-steps** for each main step
  - **Next-step suggestions**
  - **Artifact summaries**
- Edit steps inline.
- Execute the full plan sequentially.

---

## Frontend (React + Vite)

### Setup

```bash
cd frontend
npm install
npm run dev
```

- Access app at `http://localhost:5173` (default Vite port)
- Update `.env.local` with any required keys if needed.

---

## Backend (Node + Express)

### Setup

```bash
cd backend
npm install
cp .env.example .env
# Update .env with HF_API_KEY
npm run dev
```

- API endpoints:
  - `POST /api/generate-plan` → `{ prompt: string }` → returns generated steps
  - `POST /api/execute-step` → `{ prompt: string, step: Step }` → returns artifact

---

## VS Code Extension

- Hosts the frontend in a WebView panel inside VS Code.
- Minimal setup, requires building frontend before running the extension.

---

## Environment Variables

- `HF_API_KEY` — Hugging Face API key for LLM calls.
- `PORT` (optional) — backend server port (default: `4000`).

---

## License

MIT License

