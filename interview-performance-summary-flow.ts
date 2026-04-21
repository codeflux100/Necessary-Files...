'use server';
/**
 * @fileOverview A Groq-powered flow for generating an AI-powered summary of mock interview performance.
 */

import { z } from 'zod';

const InterviewPerformanceSummaryInputSchema = z.object({
  transcript: z.string().describe('The full transcript of the mock interview.'),
  confidenceScore: z.number().min(0).max(100).describe('A numerical score (0-100) representing the user\'s confidence during the interview.'),
  role: z.string().describe('The job role for which the interview was conducted.'),
});
export type InterviewPerformanceSummaryInput = z.infer<typeof InterviewPerformanceSummaryInputSchema>;

const InterviewPerformanceSummaryOutputSchema = z.object({
  overallSummary: z.string().describe('A concise overall summary of the interview performance.'),
  confidenceFeedback: z.string().describe('Specific feedback regarding the user\'s confidence during the interview, referencing the provided score.'),
  fillerWordUsage: z.string().describe('Analysis of filler word usage, including common filler words detected and suggestions for reduction.'),
  answerQualityFeedback: z.string().describe('Detailed feedback on the quality of the answers, highlighting strengths, weaknesses, and areas for improvement relevant to the job role.'),
  suggestionsForImprovement: z.array(z.string()).describe('An array of actionable suggestions to improve interview performance.'),
});
export type InterviewPerformanceSummaryOutput = z.infer<typeof InterviewPerformanceSummaryOutputSchema>;

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

/**
 * Generates an interview performance summary using the Groq Llama 3 API.
 */
export async function interviewPerformanceSummary(input: InterviewPerformanceSummaryInput): Promise<InterviewPerformanceSummaryOutput> {
  console.log("Using Groq for performance summary generation");

  const prompt = `
    You are an expert HR professional specializing in interview coaching. Your task is to analyze a mock interview transcript and provide a comprehensive performance summary and actionable feedback for a job seeker applying for the role of "${input.role}".

    User Confidence Score: ${input.confidenceScore}/100.
    Transcript: ${input.transcript}

    Return ONLY a JSON object with:
    - overallSummary: string
    - confidenceFeedback: string
    - fillerWordUsage: string
    - answerQualityFeedback: string
    - suggestionsForImprovement: string[]
  `;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Groq API error: ${errorBody}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    return JSON.parse(content) as InterviewPerformanceSummaryOutput;
  } catch (error: any) {
    console.error("Groq Performance Summary Error:", error);
    return {
      overallSummary: "We could not generate a detailed summary at this time.",
      confidenceFeedback: "Your confidence was tracked locally during the session.",
      fillerWordUsage: "Review your transcript for filler word occurrences.",
      answerQualityFeedback: "Focus on providing structured and detailed answers.",
      suggestionsForImprovement: ["Practice more mock sessions.", "Review your recorded answers."]
    };
  }
}
