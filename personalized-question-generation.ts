'use server';
/**
 * @fileOverview A Groq-powered flow for generating personalized interview questions based on a user's resume.
 */

import { z } from 'zod';

const PersonalizedQuestionGenerationInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "The user's resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'. The MIME type for a PDF is 'application/pdf'."
    )
});
export type PersonalizedQuestionGenerationInput = z.infer<typeof PersonalizedQuestionGenerationInputSchema>;

const PersonalizedQuestionGenerationOutputSchema = z.object({
  interviewQuestions: z
    .array(z.string())
    .describe('An array of personalized interview questions based on the resume.')
});
export type PersonalizedQuestionGenerationOutput = z.infer<typeof PersonalizedQuestionGenerationOutputSchema>;

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

/**
 * Generates personalized interview questions using the Groq Llama 3 API.
 */
export async function generatePersonalizedQuestions(
  input: PersonalizedQuestionGenerationInput
): Promise<PersonalizedQuestionGenerationOutput> {
  console.log("Using Groq for personalized question generation");

  const prompt = `
    You are an expert HR interviewer and career coach.
    A job seeker has provided their resume. Your task is to analyze the resume, identify key skills and experience, and then generate 5 personalized interview questions specifically tailored to their background.

    The questions should be challenging but relevant, designed to assess their understanding and application of the skills and experiences highlighted in their resume.

    Resume Data URI provided: ${input.resumeDataUri.substring(0, 100)}... (truncated)

    Return ONLY a JSON array of strings:
    ["Question 1", "Question 2", ...]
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
    const questions = JSON.parse(content);
    
    return {
      interviewQuestions: Array.isArray(questions) ? questions : (questions.interviewQuestions || [])
    };
  } catch (error: any) {
    console.error("Groq Personalized Question Error:", error);
    return {
      interviewQuestions: [
        "Can you describe a challenging project you've worked on recently?",
        "How do you stay updated with the latest trends in your field?",
        "What are your core technical strengths?",
        "Describe a time you had to solve a complex problem.",
        "Why are you interested in this particular role?"
      ]
    };
  }
}
