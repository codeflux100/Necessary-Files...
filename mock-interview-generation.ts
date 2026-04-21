'use server';
/**
 * @fileOverview A Groq-powered AI agent for generating dynamic mock interview questions.
 */

import { z } from 'zod';

const MockInterviewInputSchema = z.object({
  jobRole: z.string().describe('The job role for which to generate interview questions.'),
});
export type MockInterviewInput = z.infer<typeof MockInterviewInputSchema>;

const MockInterviewOutputSchema = z.object({
  questions: z.array(z.string()).describe('A list of mock interview questions generated for the given job role.'),
});
export type MockInterviewOutput = z.infer<typeof MockInterviewOutputSchema>;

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
 * Generates dynamic mock interview questions using the Groq Llama 3 API.
 */
export async function generateMockInterviewQuestions(
  input: MockInterviewInput
): Promise<MockInterviewOutput> {
  console.log("Using Groq for dynamic question generation: " + input.jobRole);
  
  const salt = Math.random().toString(36).substring(7);

  const prompt = `
    Generate 10 UNIQUE and challenging interview questions for the role: ${input.jobRole}.
    Randomness seed: ${salt}
    
    Requirements:
    - No generic 'tell me about yourself' questions.
    - Mix of technical skills, scenario-based problem solving, and culture fit.
    - Specific to the role of ${input.jobRole}.

    Return ONLY a valid JSON object with:
    { "questions": ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10"] }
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
          { role: "system", content: "You are a senior hiring manager. Return raw JSON only." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API Error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const cleaned = cleanJson(content);
    const parsed = JSON.parse(cleaned);
    
    if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      return { questions: parsed.questions };
    }

    throw new Error("Invalid response format from Groq");

  } catch (error: any) {
    console.error("Groq Question Generation Error:", error);
    // Return a role-specific dynamic fallback
    return {
      questions: [
        `What are the most critical technical challenges facing a ${input.jobRole} today?`,
        `Describe a time you had to optimize a complex workflow as a ${input.jobRole}.`,
        "How do you stay ahead of the curve with emerging technologies in your field?",
        "Tell me about a time you had to disagree with a technical lead's decision.",
        "How do you balance speed and quality when working under tight deadlines?",
        `Explain the core principles of successful ${input.jobRole} implementation to a non-technical stakeholder.`,
        "What is your approach to mentoring junior members on your team?",
        "Describe a situation where you had to debug a system-wide failure under pressure.",
        "How do you handle technical debt in a fast-paced product environment?",
        "Why is your unique background the best fit for this specific role?"
      ]
    };
  }
}
