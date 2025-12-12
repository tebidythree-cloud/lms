'use server';
/**
 * @fileOverview An AI flow for generating a course curriculum.
 *
 * - generateCurriculum - A server action that calls the Genkit flow to generate a curriculum.
 * - GenerateCurriculumInput - The input type for the generateCurriculum function.
 * - GenerateCurriculumOutput - The return type for the generateCurriculum function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateCurriculumInputSchema = z.object({
  title: z.string().describe('The title of the course.'),
  description: z.string().describe('A brief description of the course.'),
});
export type GenerateCurriculumInput = z.infer<
  typeof GenerateCurriculumInputSchema
>;

const CourseUnitSchema = z.object({
  title: z.string().describe('The title of the lesson or unit.'),
  type: z
    .enum(['article', 'video'])
    .describe(
      'The type of content for the unit. Default to article unless the title strongly implies video content.'
    ),
});

const CourseSectionSchema = z.object({
  title: z.string().describe('The title of the course section or chapter.'),
  description: z
    .string()
    .describe('A brief, one-sentence description of what this section covers.'),
  units: z
    .array(CourseUnitSchema)
    .describe('An array of lessons or units within this section.'),
});

const GenerateCurriculumOutputSchema = z.object({
  curriculum: z
    .array(CourseSectionSchema)
    .describe(
      'The generated course curriculum, consisting of sections and units.'
    ),
});

export type GenerateCurriculumOutput = z.infer<
  typeof GenerateCurriculumOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'generateCurriculumPrompt',
  input: { schema: GenerateCurriculumInputSchema },
  output: { schema: GenerateCurriculumOutputSchema },
  prompt: `You are an expert instructional designer. Your task is to generate a comprehensive and logically structured course curriculum based on a given title and description.

The curriculum should be broken down into sections (chapters or modules), and each section should contain multiple units (lessons).

For each section, provide a clear title and a concise one-sentence description of its content.
For each unit, provide a clear, concise title. The unit type should be 'article' by default. Only set it to 'video' if the unit title explicitly suggests video content (e.g., "Introduction Video", "Live Demo").

Course Title: {{{title}}}
Course Description: {{{description}}}

Generate a curriculum with a reasonable number of sections and units. The output must be a valid JSON object matching the provided schema.
`,
});

const generateCurriculumFlow = ai.defineFlow(
  {
    name: 'generateCurriculumFlow',
    inputSchema: GenerateCurriculumInputSchema,
    outputSchema: GenerateCurriculumOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateCurriculum(
  input: GenerateCurriculumInput
): Promise<GenerateCurriculumOutput> {
  return await generateCurriculumFlow(input);
}
