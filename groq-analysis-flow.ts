
'use server';
/**
 * @fileOverview A Groq-powered AI flow for deep interview response analysis using Relevance, Structure, and Depth metrics.
 */

import { z } from 'zod';

const GroqAnalysisInputSchema = z.object({
  question: z.string(),
  transcript: z.string(),
  total_pauses: z.number(),
  long_pauses: z.number(),
  filler_count: z.number(),
  confidence_score: z.number(),
  role: z.string(),
});

export type GroqAnalysisInput = z.infer<typeof GroqAnalysisInputSchema>;

const GroqAnalysisOutputSchema = z.object({
  content_scores: z.object({
    relevance: z.number().min(0).max(10),
    structure: z.number().min(0).max(10),
    depth: z.number().min(0).max(10),
  }),
  speech_scores: z.object({
    clarity: z.number().min(0).max(10),
    confidence: z.number().min(0).max(10),
    fluency: z.number().min(0).max(10),
  }),
  issues: z.array(z.string()),
  suggestions: z.array(z.string()),
  summary: z.string(),
});

export type GroqAnalysisOutput = z.infer<typeof GroqAnalysisOutputSchema>;

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

function cleanJson(text: string) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return jsonMatch[0];
    return text.trim();
  } catch (e) {
    return text;
  }
}

/**
 * Analyzes an interview response using Llama 3 focusing on Relevance, Structure, and Depth.
 */
export async function analyzeResponseWithGroq(input: GroqAnalysisInput): Promise<GroqAnalysisOutput> {
  if (!input.transcript || input.transcript.length < 5 || input.transcript === "[No speech captured]") {
    return {
      content_scores: { relevance: 0, structure: 0, depth: 0 },
      speech_scores: { clarity: 0, confidence: 0, fluency: 0 },
      issues: ["No verbal response detected."],
      suggestions: ["Please provide a clear answer for analysis."],
      summary: "Evaluation skipped due to empty response."
    };
  }

  const prompt = `
    Analyze this interview response.
    Question: "${input.question}"
    Transcript: "${input.transcript}"
    Role: ${input.role}
    
    Stats:
    - Fillers: ${input.filler_count}
    - Long Pauses: ${input.long_pauses}
    - Confidence Index: ${input.confidence_score}%

    Evaluation Focus (Scores 0-10):
    1. Relevance: Does the answer directly address the question?
    2. Structure: Is the answer organized and easy to follow?
    3. Depth: Does it show deep expertise or just surface level knowledge?
    
    Speech Feedback:
    - Clarity/Fluency: Impacted by fillers and pauses.
    - Confidence: Based on stats and transcript tone.

    Return ONLY raw JSON:
    {
      "content_scores": {"relevance": 0-10, "structure": 0-10, "depth": 0-10},
      "speech_scores": {"clarity": 0-10, "confidence": 0-10, "fluency": 0-10},
      "issues": ["list of issues"],
      "suggestions": ["list of actionable tips"],
      "summary": "1-sentence executive summary"
    }
  `;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: "You are a professional hiring expert. Output JSON only." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
      }),
    });

    if (!response.ok) throw new Error(`Groq API Error: ${response.status}`);

    const data = await response.json();
    const cleaned = cleanJson(data.choices[0].message.content);
    return JSON.parse(cleaned) as GroqAnalysisOutput;
  } catch (error: any) {
    console.error("Groq Analysis Error:", error);
    return {
      content_scores: { relevance: 1, structure: 1, depth: 1 },
      speech_scores: { clarity: 1, confidence: 1, fluency: 1 },
      issues: ["AI analysis failed."],
      suggestions: ["Check connectivity and try again."],
      summary: "Analysis unavailable."
    };
  }
}
