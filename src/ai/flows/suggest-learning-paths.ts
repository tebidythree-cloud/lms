'use server';

/**
 * @fileOverview An AI-powered content suggestion flow for suggesting relevant learning paths and external courses.
 *
 * - suggestLearningPaths - A function that suggests relevant learning paths and external courses based on employee roles and historical learning data.
 * - SuggestLearningPathsInput - The input type for the suggestLearningPaths function.
 * - SuggestLearningPathsOutput - The return type for the suggestLearningPaths function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLearningPathsInputSchema = z.object({
  employeeRole: z.string().describe('The role of the employee.'),
  historicalLearningData: z.string().describe('The historical learning data of the employee in JSON format.'),
  availableCourses: z.string().describe('The available courses in JSON format.'),
});
export type SuggestLearningPathsInput = z.infer<typeof SuggestLearningPathsInputSchema>;

const SuggestLearningPathsOutputSchema = z.object({
  suggestedLearningPaths: z.string().describe('The suggested learning paths for the employee in JSON format.'),
  suggestedExternalCourses: z.string().describe('The suggested external courses for the employee in JSON format.'),
});
export type SuggestLearningPathsOutput = z.infer<typeof SuggestLearningPathsOutputSchema>;

export async function suggestLearningPaths(input: SuggestLearningPathsInput): Promise<SuggestLearningPathsOutput> {
  return suggestLearningPathsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestLearningPathsPrompt',
  input: {schema: SuggestLearningPathsInputSchema},
  output: {schema: SuggestLearningPathsOutputSchema},
  prompt: `You are an AI assistant that suggests relevant learning paths and external courses based on employee roles and historical learning data.

  Analyze the employee's role, historical learning data, and available courses to provide personalized learning path and external course suggestions.

  Employee Role: {{{employeeRole}}}
  Historical Learning Data: {{{historicalLearningData}}}
  Available Courses: {{{availableCourses}}}

  Based on the above information, suggest relevant learning paths and external courses in JSON format.
  Ensure the JSON is valid and contains two fields:
  - suggestedLearningPaths: An array of suggested learning path IDs.
  - suggestedExternalCourses: An array of suggested external course IDs.`,
});

const suggestLearningPathsFlow = ai.defineFlow(
  {
    name: 'suggestLearningPathsFlow',
    inputSchema: SuggestLearningPathsInputSchema,
    outputSchema: SuggestLearningPathsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
