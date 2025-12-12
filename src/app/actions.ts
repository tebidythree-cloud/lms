'use server';

import { z } from 'zod';
import { suggestLearningPaths, SuggestLearningPathsInput } from '@/ai/flows/suggest-learning-paths';
import { mockAvailableCoursesForAI, mockHistoricalDataForAI } from '@/lib/mock-data';
import { generateCurriculum, GenerateCurriculumInput, GenerateCurriculumOutput } from '@/ai/flows/generate-curriculum';
import { doc, updateDoc, DocumentReference } from 'firebase/firestore';
import { CourseSection, CourseUnit, ContentBlock } from '@/lib/types';


// == AI Learning Path Suggester ==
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


// == AI Curriculum Generator ==

const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Helper to convert AI output to content blocks
const unitToBlocks = (unit: GenerateCurriculumOutput['curriculum'][0]['units'][0]): ContentBlock[] => {
    const blocks: ContentBlock[] = [];
    if (unit.type === 'video') {
        blocks.push({
            id: generateId('block'),
            type: 'video',
            url: '', // Needs to be filled by user
        });
        blocks.push({
            id: generateId('block'),
            type: 'text',
            content: 'أضف وصفًا أو نصًا إضافيًا لهذا الفيديو هنا.',
        });
    } else { // article
        blocks.push({
            id: generateId('block'),
            type: 'text',
            content: `ابدأ بكتابة محتوى هذه الوحدة هنا. يمكنك إضافة المزيد من كتل المحتوى مثل الصور ومقاطع الفيديو والاختبارات القصيرة.`,
        });
    }
    return blocks;
};

export type CurriculumGeneratorState = {
    message?: string;
    errors?: string;
    curriculum?: CourseSection[] | null;
}

export async function generateCurriculumAction(
    courseRef: DocumentReference,
    prevState: CurriculumGeneratorState, 
    formData: FormData
): Promise<CurriculumGeneratorState> {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;

    if (!title) {
        return { errors: "Course title is required to generate a curriculum." };
    }

    try {
        const aiInput: GenerateCurriculumInput = { title, description };
        const result = await generateCurriculum(aiInput);
        
        if (result && result.curriculum) {
            // Add unique IDs to sections and units, and convert units to blocks
            const curriculumWithIds: CourseSection[] = result.curriculum.map(section => ({
                ...section,
                id: generateId('section'),
                units: section.units.map(unit => ({
                    id: generateId('unit'),
                    title: unit.title,
                    isDraft: true,
                    blocks: unitToBlocks(unit),
                })),
            }));
            
            await updateDoc(courseRef, { curriculum: curriculumWithIds, description: description || '' });
            return { message: 'Curriculum generated successfully!', curriculum: curriculumWithIds };
        }
        return { errors: "Failed to generate curriculum from AI." };

    } catch (error) {
        console.error("AI Curriculum Generation Error: ", error);
        return { errors: "An unexpected error occurred while generating the curriculum." };
    }
}

    