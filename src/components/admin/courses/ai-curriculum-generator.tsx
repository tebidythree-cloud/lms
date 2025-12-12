'use client';

import React, { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { generateCurriculumAction, CurriculumGeneratorState } from '@/app/actions';
import type { CourseSection } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { DocumentReference } from 'firebase/firestore';


type AiCurriculumGeneratorProps = {
  title: string;
  description: string;
  onGenerate: (curriculum: CourseSection[]) => Promise<void>;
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

export function AiCurriculumGenerator({ title, description, onGenerate }: AiCurriculumGeneratorProps) {
  const initialState: CurriculumGeneratorState = { message: '', errors: '', curriculum: null };
  
  const formAction = async (prevState: CurriculumGeneratorState, formData: FormData) => {
    // We bind a dummy document reference because the action expects one, but we handle the update manually.
    const dummyRef = { id: 'dummy', path: 'dummy' } as DocumentReference;
    const boundAction = generateCurriculumAction.bind(null, dummyRef);
    const result = await boundAction(prevState, formData);

    if (result.curriculum) {
        await onGenerate(result.curriculum);
    }
    return result;
  };
  const [state, dispatch] = useActionState(formAction, initialState);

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
        <input type="hidden" name="title" value={title} />
        <input type="hidden" name="description" value={description} />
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
