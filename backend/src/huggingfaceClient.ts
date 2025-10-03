import axios from 'axios';

const HF_API_KEY = process.env.HF_API_KEY;
const MODEL = 'openai/gpt-oss-120b:novita'; // model

export interface Step {
  id: string;
  title: string;
  detail: string;
  status: 'pending' | 'done';
}

// Generate steps / plan
export async function generatePlanFromLLM(prompt: string): Promise<Step[]> {
  try {
    const response = await axios.post(
      'https://router.huggingface.co/v1/chat/completions',
      {
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_new_tokens: 150,
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const text: string =
      response.data?.choices?.[0]?.message?.content ?? 'Default plan';

    return text
      .split('\n')
      .filter(line => line.trim())
      .map((line, i) => ({
        id: `s-${i}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Step ${i + 1}`,
        detail: line,
        status: 'pending',
      }));
  } catch (err: any) {
    console.error('HF API error (generatePlanFromLLM):', err.response?.data ?? err.message);
    return [
      { id: 's-1', title: 'Parse problem', detail: 'Extract input/output and constraints', status: 'pending' },
      { id: 's-2', title: 'Choose algorithm', detail: 'Pick algorithm and tradeoffs', status: 'pending' },
    ];
  }
}

// Execute a step
export async function executeStepWithLLM(
  prompt: string,
  step: { title: string; detail: string }
): Promise<string> {
  try {
    const response = await axios.post(
      'https://router.huggingface.co/v1/chat/completions',
      {
        model: MODEL,
        messages: [
          { role: 'user', content: `${prompt}\nStep: ${step.title}\n${step.detail}` },
        ],
        max_new_tokens: 100,
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data?.choices?.[0]?.message?.content ?? '// artifact not generated';
  } catch (err: any) {
    console.error('HF executeStep error:', err.response?.data ?? err.message);
    return '// artifact fallback';
  }
}

// Generate sub-steps for a step
export async function generateSubstepsFromLLM(stepDetail: string): Promise<string[]> {
  const prompt = `Break the following step into smaller actionable sub-steps:\n\n${stepDetail}`;
  const steps = await generatePlanFromLLM(prompt);
  return steps.map(s => s.detail);
}

// Suggest next step after this step
export async function suggestNextStepFromLLM(stepDetail: string): Promise<string> {
  const prompt = `Given the completed step below, suggest the next logical step:\n\n${stepDetail}`;
  const steps = await generatePlanFromLLM(prompt);
  return steps[0]?.detail ?? 'No suggestion';
}

// Summarize an artifact
export async function summarizeArtifactFromLLM(artifact: string): Promise<string> {
  const prompt = `Summarize the following artifact in a concise way:\n\n${artifact}`;
  const steps = await generatePlanFromLLM(prompt);
  return steps[0]?.detail ?? 'Summary not available';
}
