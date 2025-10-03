import React, { useState } from 'react';

interface Step {
  id: string;
  title: string;
  detail: string;
  status?: 'pending' | 'done';
}

export default function App() {
  const [plan, setPlan] = useState<Step[]>([]);
  const [prompt, setPrompt] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [artifacts, setArtifacts] = useState<Record<string, string>>({});
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingSteps, setLoadingSteps] = useState<Record<string, boolean>>({});

  const generatePlan = async () => {
    if (!prompt) return;
    setLoadingPlan(true);
    try {
      const res = await fetch('http://localhost:4000/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setPlan(data.steps.map((s: any) => ({ ...s, status: 'pending' })));
      setLog(prev => [...prev, 'Generated plan from model']);
    } catch (err) {
      console.error(err);
      setLog(prev => [...prev, 'Failed to generate plan']);
    } finally {
      setLoadingPlan(false);
    }
  };

  const executeStep = async (stepId: string) => {
    const step = plan.find(s => s.id === stepId);
    if (!step) return;

    setLoadingSteps(prev => ({ ...prev, [stepId]: true }));
    try {
      const res = await fetch('http://localhost:4000/api/execute-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, step }),
      });
      const data = await res.json();

      setArtifacts(prev => ({ ...prev, [stepId]: data.artifact }));
      setPlan(prev => prev.map(s => s.id === stepId ? { ...s, status: 'done' } : s));
      setLog(prev => [...prev, `Executed step ${stepId}`]);
    } catch (err) {
      console.error(err);
      setLog(prev => [...prev, `Failed to execute step ${stepId}`]);
    } finally {
      setLoadingSteps(prev => ({ ...prev, [stepId]: false }));
    }
  };

  const updateStep = (stepId: string, patch: Partial<Step>) => {
    setPlan(prev => prev.map(s => s.id === stepId ? { ...s, ...patch } : s));
  };

  const executeAll = async () => {
    for (const s of plan) {
      if (s.status !== 'done') await executeStep(s.id);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Traycer Lite — Planning Layer</h1>
        <p className="muted">Enter an assessment prompt and let the planning-layer do the rest.</p>
      </header>
      <main>
        <section className="left">
          <label>Assessment / Prompt</label>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={6} />
          <div className="controls">
            <button onClick={generatePlan} disabled={loadingPlan}>
              {loadingPlan ? 'Generating...' : 'Generate Plan'}
            </button>
            <button onClick={executeAll} disabled={plan.length === 0}>Execute Plan</button>
          </div>
          <div className="log">
            <h3>Activity Log</h3>
            <ul>{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
          </div>
        </section>

        <section className="center">
          <h3>Plan</h3>
          {plan.length === 0 && <p className="muted">No plan yet. Click <strong>Generate Plan</strong>.</p>}
          <ol className="plan-list">
            {plan.map(s => (
              <li key={s.id} className={s.status}>
                <div className="plan-head">
                  <strong>{s.title}</strong>
                  <span className="status">{s.status}</span>
                </div>
                <p className="detail">{s.detail}</p>
                <div className="step-actions">
                  <button 
                    onClick={() => executeStep(s.id)} 
                    disabled={s.status === 'done' || loadingSteps[s.id]}
                  >
                    {loadingSteps[s.id] ? 'Executing...' : 'Execute'}
                  </button>
                  <button onClick={() => updateStep(s.id, { title: s.title + ' (edited)' })}>Edit</button>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="right">
          <h3>Artifacts</h3>
          {Object.keys(artifacts).length === 0 && <p className="muted">No artifacts yet. Execute steps to generate outputs.</p>}
          <div className="artifacts">
            {plan.map(s => (
              <div key={s.id} className="artifact">
                <h4>{s.title}</h4>
                <pre>{artifacts[s.id] ?? '// (no artifact yet)'}</pre>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <p className="muted">Prototype — connected to Hugging Face GPT-2 / LLM backend</p>
      </footer>
    </div>
  );
}
