// huggingfaceClient.ts
import axios from 'axios';

const HF_API_KEY = process.env.HF_API_KEY;
const MODEL = 'openai/gpt-oss-120b:novita'; //  model

export interface Step {
  id: string;
  title: string;
  detail: string;
  status: 'pending' | 'done';
}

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
      response.data?.choices?.[0]?.message?.content ??
      'Default plan';

    const steps: Step[] = text
      .split('\n')
      .filter(line => line.trim())
      .map((line, i) => ({
        id: `s-${i}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Step ${i + 1}`,
        detail: line,
        status: 'pending',
      }));

    return steps;
  } catch (err: any) {
    console.error('HF API error (generatePlanFromLLM):', err.response?.data ?? err.message);
    return [
      {
        id: 's-1',
        title: 'Parse problem',
        detail: 'Extract input/output and constraints',
        status: 'pending',
      },
      {
        id: 's-2',
        title: 'Choose algorithm',
        detail: 'Pick algorithm and tradeoffs',
        status: 'pending',
      },
    ];
  }
}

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
          {
            role: 'user',
            content: `${prompt}\nStep: ${step.title}\n${step.detail}`,
          },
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
