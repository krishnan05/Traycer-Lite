import dotenv from 'dotenv';
dotenv.config(); 

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { generatePlanFromLLM, executeStepWithLLM } from './huggingfaceClient';

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post('/api/generate-plan', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  const steps = await generatePlanFromLLM(prompt);
  return res.json({ steps });
});

app.post('/api/execute-step', async (req, res) => {
  const { prompt, step } = req.body;
  if (!prompt || !step) return res.status(400).json({ error: 'prompt and step required' });
  const artifact = await executeStepWithLLM(prompt, step);
  return res.json({ artifact });
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
