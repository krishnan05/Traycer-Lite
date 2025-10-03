import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { 
  generatePlanFromLLM, 
  executeStepWithLLM,
  generateSubstepsFromLLM,
  suggestNextStepFromLLM,
  summarizeArtifactFromLLM
} from './huggingfaceClient';

const app = express();
app.use(cors());
app.use(bodyParser.json());


// Generate main plan
app.post('/api/generate-plan', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  const steps = await generatePlanFromLLM(prompt);
  return res.json({ steps });
});

// Execute a single step
app.post('/api/execute-step', async (req, res) => {
  const { prompt, step } = req.body;
  if (!prompt || !step) return res.status(400).json({ error: 'prompt and step required' });
  const artifact = await executeStepWithLLM(prompt, step);
  return res.json({ artifact });
});

// Generate sub-steps
app.post('/api/generate-substeps', async (req, res) => {
  const { step } = req.body;
  if (!step) return res.status(400).json({ error: 'step required' });
  const substeps = await generateSubstepsFromLLM(step.detail);
  return res.json({ substeps });
});

// Suggest next step
app.post('/api/suggest-step', async (req, res) => {
  const { step } = req.body;
  if (!step) return res.status(400).json({ error: 'step required' });
  const suggestion = await suggestNextStepFromLLM(step.detail);
  return res.json({ suggestion });
});

// Summarize artifact
app.post('/api/summarize-artifact', async (req, res) => {
  const { artifact } = req.body;
  if (!artifact) return res.status(400).json({ error: 'artifact required' });
  const summary = await summarizeArtifactFromLLM(artifact);
  return res.json({ summary });
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
