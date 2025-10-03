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

  const [substeps, setSubsteps] = useState<Record<string, string[]>>({});
  const [loadingSubsteps, setLoadingSubsteps] = useState<Record<string, boolean>>({});
  const [suggestions, setSuggestions] = useState<Record<string, string>>({});
  const [artifactSummary, setArtifactSummary] = useState<Record<string, string>>({});
  const [showSubsteps, setShowSubsteps] = useState<Record<string, boolean>>({});
  const [showSuggestions, setShowSuggestions] = useState<Record<string, boolean>>({});
  const [showArtifactSummary, setShowArtifactSummary] = useState<Record<string, boolean>>({});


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

  const executeAll = async () => {
    for (const s of plan) {
      if (s.status !== 'done') await executeStep(s.id);
    }
  };

  const updateStep = (stepId: string, patch: Partial<Step>) => {
    setPlan(prev => prev.map(s => s.id === stepId ? { ...s, ...patch } : s));
  };


  const generateSubsteps = async (stepId: string) => {
    const step = plan.find(s => s.id === stepId);
    if (!step) return;

    setLoadingSubsteps(prev => ({ ...prev, [stepId]: true }));
    try {
      const res = await fetch('http://localhost:4000/api/generate-substeps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step }),
      });
      const data = await res.json();
      setSubsteps(prev => ({ ...prev, [stepId]: data.substeps }));
      setShowSubsteps(prev => ({ ...prev, [stepId]: true }));
      setLog(prev => [...prev, `Generated sub-steps for ${stepId}`]);
    } catch (err) {
      console.error(err);
      setLog(prev => [...prev, `Failed to generate sub-steps for ${stepId}`]);
    } finally {
      setLoadingSubsteps(prev => ({ ...prev, [stepId]: false }));
    }
  };

  const suggestStep = async (stepId: string) => {
    const step = plan.find(s => s.id === stepId);
    if (!step) return;

    try {
      const res = await fetch('http://localhost:4000/api/suggest-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ step }),
      });
      const data = await res.json();
      setSuggestions(prev => ({ ...prev, [stepId]: data.suggestion }));
      setShowSuggestions(prev => ({ ...prev, [stepId]: true }));
      setLog(prev => [...prev, `Suggested next step for ${stepId}`]);
    } catch (err) {
      console.error(err);
      setLog(prev => [...prev, `Failed to suggest step for ${stepId}`]);
    }
  };

  const summarizeArtifact = async (stepId: string) => {
    const artifact = artifacts[stepId];
    if (!artifact) return;

    try {
      const res = await fetch('http://localhost:4000/api/summarize-artifact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artifact }),
      });
      const data = await res.json();
      setArtifactSummary(prev => ({ ...prev, [stepId]: data.summary }));
      setShowArtifactSummary(prev => ({ ...prev, [stepId]: true }));
      setLog(prev => [...prev, `Summarized artifact for ${stepId}`]);
    } catch (err) {
      console.error(err);
      setLog(prev => [...prev, `Failed to summarize artifact for ${stepId}`]);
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
            <button onClick={executeAll} disabled={plan.length === 0}>
              Execute Plan
            </button>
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
                  <button onClick={() => updateStep(s.id, { title: s.title + ' (edited)' })}>
                    Edit
                  </button>

                  <button
                    onClick={() => generateSubsteps(s.id)}
                    disabled={loadingSubsteps[s.id]}
                  >
                    {loadingSubsteps[s.id] ? 'Loading...' : 'Sub-steps'}
                  </button>
                  <button onClick={() => suggestStep(s.id)}>Suggest Next</button>
                  <button onClick={() => summarizeArtifact(s.id)}>Summarize Artifact</button>
                </div>

                {/* Collapsible Sub-steps */}
                {substeps[s.id] && (
                  <div>
                    <button
                      onClick={() => setShowSubsteps(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                      className="toggle-button"
                    >
                      {showSubsteps[s.id] ? 'Hide Sub-steps' : 'Show Sub-steps'}
                    </button>
                    {showSubsteps[s.id] && (
                      <ul className="substeps">
                        {substeps[s.id].map((ss, i) => <li key={i}>{ss}</li>)}
                      </ul>
                    )}
                  </div>
                )}

                {/* Collapsible Suggestion */}
                {suggestions[s.id] && (
                  <div>
                    <button
                      onClick={() => setShowSuggestions(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                      className="toggle-button"
                    >
                      {showSuggestions[s.id] ? 'Hide Suggestion' : 'Show Suggestion'}
                    </button>
                    {showSuggestions[s.id] && (
                      <p className="suggestion">Suggestion: {suggestions[s.id]}</p>
                    )}
                  </div>
                )}

                {/* Collapsible Artifact Summary */}
                {artifactSummary[s.id] && (
                  <div>
                    <button
                      onClick={() => setShowArtifactSummary(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                      className="toggle-button"
                    >
                      {showArtifactSummary[s.id] ? 'Hide Summary' : 'Show Summary'}
                    </button>
                    {showArtifactSummary[s.id] && (
                      <p className="artifact-summary">{artifactSummary[s.id]}</p>
                    )}
                  </div>
                )}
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
