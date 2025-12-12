
'use client';

import React from 'react';
import type { CourseUnit, QuizQuestion } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Video, FileText, MapPin, HelpCircle, PlusCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

// A sub-component for editing a single quiz question
function QuizQuestionEditor({ 
    question, 
    onQuestionChange,
    onDeleteQuestion,
}: { 
    question: QuizQuestion,
    onQuestionChange: (updatedQuestion: QuizQuestion) => void,
    onDeleteQuestion: () => void,
}) {
    
    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onQuestionChange({ ...question, text: e.target.value });
    };

    const handleOptionChange = (optionId: string, text: string) => {
        const updatedOptions = question.options.map(opt => 
            opt.id === optionId ? { ...opt, text } : opt
        );
        onQuestionChange({ ...question, options: updatedOptions });
    };

    const handleCorrectOptionChange = (optionId: string) => {
        onQuestionChange({ ...question, correctOptionId: optionId });
    };

    const addOption = () => {
        if (question.options.length >= 4) return;
        const newOption = { id: `opt_${Date.now()}`, text: '' };
        onQuestionChange({ ...question, options: [...question.options, newOption] });
    };

    const deleteOption = (optionId: string) => {
        if (question.options.length <= 2) return; // Must have at least 2 options
        const updatedOptions = question.options.filter(opt => opt.id !== optionId);
        onQuestionChange({ ...question, options: updatedOptions });
    };

    return (
        <Card className="bg-muted/50">
            <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                    <Input 
                        placeholder="اكتب سؤالك هنا..." 
                        value={question.text} 
                        onChange={handleTextChange}
                        className="font-semibold"
                    />
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={onDeleteQuestion}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                <RadioGroup value={question.correctOptionId} onValueChange={handleCorrectOptionChange}>
                    {question.options.map(option => (
                        <div key={option.id} className="flex items-center gap-2">
                             <RadioGroupItem value={option.id} id={option.id} />
                             <Input 
                                placeholder="نص الخيار" 
                                value={option.text}
                                onChange={(e) => handleOptionChange(option.id, e.target.value)}
                             />
                             <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/50 hover:text-destructive" onClick={() => deleteOption(option.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </RadioGroup>
                {question.options.length < 4 && (
                     <Button variant="outline" size="sm" onClick={addOption}>
                        <PlusCircle className="ml-2 h-4 w-4" />
                        إضافة خيار
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}


function UnitEditor({ unit, onUnitChange, isSaving }: { unit: CourseUnit, onUnitChange: (field: keyof CourseUnit, value: any) => void, isSaving: boolean }) {
    
    const handleInputBlur = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        onUnitChange(name as keyof CourseUnit, value);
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
                    <Input name="title" defaultValue={unit.title} onBlur={handleInputBlur} className="text-lg"/>
                </div>

                {unit.type === 'article' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">المحتوى</label>
                        <Textarea name="content" defaultValue={unit.content || ''} onBlur={handleInputBlur} rows={15} />
                    </div>
                )}
                {unit.type === 'video' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">رابط الفيديو</label>
                        <Input name="url" defaultValue={unit.url || ''} onBlur={handleInputBlur} placeholder="https://youtube.com/..." />
                    </div>
                )}
                 {unit.type === 'in-person' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">الموقع</label>
                        <Input name="location" defaultValue={unit.location || ''} onBlur={handleInputBlur} placeholder="قاعة الاجتماعات الرئيسية" />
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
