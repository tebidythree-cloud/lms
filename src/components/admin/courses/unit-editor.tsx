'use client';

import React from 'react';
import type { CourseUnit, QuizQuestion } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Video, FileText, MapPin, HelpCircle, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QuizQuestionEditor } from './quiz-question-editor';

function UnitEditor({ unit, onUnitChange, isSaving }: { unit: CourseUnit, onUnitChange: (field: keyof CourseUnit, value: any) => void, isSaving: boolean }) {
    
    const handleFieldBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (unit[name as keyof CourseUnit] !== value) {
            onUnitChange(name as keyof CourseUnit, value);
        }
    };

    const handleQuestionsChange = (updatedQuestions: QuizQuestion[]) => {
        onUnitChange('questions', updatedQuestions);
    };

    const addQuestion = () => {
        const newQuestion: QuizQuestion = {
            id: `q_${Date.now()}`,
            text: '',
            options: [
                { id: `opt_${Date.now()}_1`, text: '' },
                { id: `opt_${Date.now()}_2`, text: '' },
            ],
            correctOptionId: ''
        };
        handleQuestionsChange([...(unit.questions || []), newQuestion]);
    };

    const updateQuestion = (questionId: string, updatedQuestion: QuizQuestion) => {
        const updatedQuestions = (unit.questions || []).map(q => q.id === questionId ? updatedQuestion : q);
        handleQuestionsChange(updatedQuestions);
    }
    
    const deleteQuestion = (questionId: string) => {
        const updatedQuestions = (unit.questions || []).filter(q => q.id !== questionId);
        handleQuestionsChange(updatedQuestions);
    }

    const UnitIcon = {
        video: Video,
        article: FileText,
        'in-person': MapPin,
        quiz: HelpCircle,
    }[unit.type];

    return (
        <div className="p-8 h-full overflow-y-auto" key={unit.id}>
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-md">
                    <UnitIcon className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">تحرير الوحدة</h2>
                {isSaving && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
            </div>
            
            <div className="space-y-6 max-w-2xl">
                <div className="space-y-2">
                    <label className="text-sm font-medium">عنوان الوحدة</label>
                    <Input name="title" defaultValue={unit.title} onBlur={handleFieldBlur} className="text-lg"/>
                </div>

                {unit.type === 'article' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">المحتوى</label>
                        <Textarea name="content" defaultValue={unit.content || ''} onBlur={handleFieldBlur} rows={15} />
                    </div>
                )}
                {unit.type === 'video' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">رابط الفيديو</label>
                        <Input name="url" defaultValue={unit.url || ''} onBlur={handleFieldBlur} placeholder="https://youtube.com/..." />
                    </div>
                )}
                 {unit.type === 'in-person' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">الموقع</label>
                        <Input name="location" defaultValue={unit.location || ''} onBlur={handleFieldBlur} placeholder="قاعة الاجتماعات الرئيسية" />
                    </div>
                )}
                 {unit.type === 'quiz' && (
                     <div className="space-y-4">
                        {(unit.questions || []).map(q => (
                            <QuizQuestionEditor 
                                key={q.id} 
                                question={q}
                                onQuestionChange={(updated) => updateQuestion(q.id, updated)}
                                onDeleteQuestion={() => deleteQuestion(q.id)}
                                onSave={handleQuestionsChange}
                            />
                        ))}
                         <Button onClick={addQuestion}>
                            <PlusCircle className="ml-2 h-4 w-4" />
                            إضافة سؤال
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export { UnitEditor };
