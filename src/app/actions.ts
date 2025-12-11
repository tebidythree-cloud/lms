'use server';

import { z } from 'zod';
import { suggestLearningPaths, SuggestLearningPathsInput } from '@/ai/flows/suggest-learning-paths';
import { mockAvailableCoursesForAI, mockHistoricalDataForAI } from '@/lib/mock-data';

const SuggestionSchema = z.object({
  employeeRole: z.string().min(1, { message: 'الرجاء اختيار دور وظيفي.' }),
});

export type SuggestionState = {
  message?: string | null;
  errors?: {
    employeeRole?: string[];
  };
  suggestions?: {
    learningPaths: any[];
    externalCourses: any[];
  } | null;
};

export async function getLearningPathSuggestion(prevState: SuggestionState, formData: FormData): Promise<SuggestionState> {
  const validatedFields = SuggestionSchema.safeParse({
    employeeRole: formData.get('employeeRole'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'البيانات المدخلة غير صالحة.',
    };
  }

  const { employeeRole } = validatedFields.data;

  try {
    const aiInput: SuggestLearningPathsInput = {
      employeeRole,
      historicalLearningData: JSON.stringify(mockHistoricalDataForAI),
      availableCourses: JSON.stringify(mockAvailableCoursesForAI),
    };

    const result = await suggestLearningPaths(aiInput);
    
    const suggestedLearningPaths = result.suggestedLearningPaths ? JSON.parse(result.suggestedLearningPaths) : [];
    const suggestedExternalCourses = result.suggestedExternalCourses ? JSON.parse(result.suggestedExternalCourses) : [];
    
    // For MVP, we map IDs to mock data. A real app would fetch from Firestore.
    const fullLearningPaths = suggestedLearningPaths
      .map((id: string) => mockAvailableCoursesForAI.find(c => c.id === id || c.name === id))
      .filter(Boolean);

    const fullExternalCourses = suggestedExternalCourses
      .map((id: string) => mockAvailableCoursesForAI.find(c => c.id === id || c.title === id))
      .filter(Boolean);

    return {
      message: 'تم إنشاء الاقتراحات بنجاح.',
      suggestions: {
        learningPaths: fullLearningPaths,
        externalCourses: fullExternalCourses,
      },
    };
  } catch (error) {
    console.error(error);
    return { message: 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. الرجاء المحاولة مرة أخرى.' };
  }
}
