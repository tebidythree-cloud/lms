'use client';

import React from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateCurriculumAction, CurriculumGeneratorState } from '@/app/actions';
import { Course } from '@/lib/types';
import { DocumentReference } from 'firebase/firestore';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type AiCurriculumGeneratorProps = {
  course: Course;
  courseRef: DocumentReference;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending ? (
        <>
          <Loader2 className="ml-2 h-5 w-5 animate-spin" />
          جاري الإنشاء...
        </>
      ) : (
        <>
          <Sparkles className="ml-2 h-5 w-5" />
          أنشئ المنهج الدراسي باستخدام الذكاء الاصطناعي
        </>
      )}
    </Button>
  );
}

export function AiCurriculumGenerator({ course, courseRef }: AiCurriculumGeneratorProps) {
  const initialState: CurriculumGeneratorState = { message: '', errors: '', curriculum: null };
  const generateWithCourseRef = generateCurriculumAction.bind(null, courseRef);
  const [state, dispatch] = useActionState(generateWithCourseRef, initialState);

  // The useDoc hook in the parent will update the UI when the curriculum is saved
  // No need to handle state.curriculum here directly for UI update

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-50">
      <div className="p-4 bg-primary/10 rounded-full mb-4">
        <Sparkles className="h-10 w-10 text-primary" />
      </div>
      <h3 className="text-2xl font-bold tracking-tight">
        ابدأ بقوة مع الذكاء الاصطناعي
      </h3>
      <p className="text-muted-foreground max-w-md mb-6">
        دع مساعدنا الذكي يقترح هيكلًا كاملاً للدورة بناءً على العنوان والوصف اللذين قمت بإعدادهما.
      </p>
      
      <form action={dispatch}>
        <input type="hidden" name="title" value={course.title} />
        <input type="hidden" name="description" value={course.description} />
        <SubmitButton />
      </form>

      {state?.errors && (
         <Alert variant="destructive" className="mt-6 max-w-md text-right">
            <AlertTitle>حدث خطأ</AlertTitle>
            <AlertDescription>
                {state.errors}
            </AlertDescription>
         </Alert>
      )}
    </div>
  );
}
