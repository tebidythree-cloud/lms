'use client';

import React, { useState, useEffect } from 'react';
import type { QuizQuestion, QuizOption } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Label } from '@/components/ui/label';

// A sub-component for editing a single quiz question
export function QuizQuestionEditor({ 
    question, 
    onQuestionChange,
    onDeleteQuestion,
}: { 
    question: QuizQuestion;
    onQuestionChange: (updatedQuestion: QuizQuestion) => void;
    onDeleteQuestion: () => void;
}) {
    const [localQuestion, setLocalQuestion] = useState(question);

    // Sync parent state whenever local state changes
    useEffect(() => {
        // Compare to avoid infinite loops
        if (JSON.stringify(localQuestion) !== JSON.stringify(question)) {
            const timer = setTimeout(() => {
                onQuestionChange(localQuestion);
            }, 500); // Debounce to avoid rapid-fire updates
            return () => clearTimeout(timer);
        }
    }, [localQuestion, onQuestionChange, question]);

    // Update local state if the prop changes from parent
    useEffect(() => {
        setLocalQuestion(question);
    }, [question]);

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalQuestion({ ...localQuestion, text: e.target.value });
    };

    const handleOptionChange = (optionId: string, text: string) => {
        const updatedOptions = localQuestion.options.map(opt => 
            opt.id === optionId ? { ...opt, text } : opt
        );
        setLocalQuestion({ ...localQuestion, options: updatedOptions });
    };

    const handleCorrectOptionChange = (correctOptionId: string) => {
        setLocalQuestion({ ...localQuestion, correctOptionId });
    };

    const addOption = () => {
        if (localQuestion.options.length >= 4) return;
        const newOption: QuizOption = { id: `opt_${Date.now()}`, text: '' };
        const updatedOptions = [...localQuestion.options, newOption];
        setLocalQuestion({ ...localQuestion, options: updatedOptions });
    };

    const deleteOption = (optionId: string) => {
        if (localQuestion.options.length <= 2) return; // Must have at least 2 options
        const updatedOptions = localQuestion.options.filter(opt => opt.id !== optionId);
        // If the deleted option was the correct one, reset it
        const newCorrectOptionId = localQuestion.correctOptionId === optionId ? '' : localQuestion.correctOptionId;
        setLocalQuestion({ ...localQuestion, options: updatedOptions, correctOptionId: newCorrectOptionId });
    };

    return (
        <Card className="bg-muted/50">
            <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                    <Input 
                        placeholder="اكتب سؤالك هنا..." 
                        value={localQuestion.text} 
                        onChange={handleTextChange}
                        className="font-semibold"
                    />
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={onDeleteQuestion}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                <RadioGroup value={localQuestion.correctOptionId} onValueChange={handleCorrectOptionChange}>
                    {localQuestion.options.map(option => (
                        <div key={option.id} className="flex items-center gap-2 group">
                             <RadioGroupItem value={option.id} id={`${localQuestion.id}-${option.id}`} />
                             <Label htmlFor={`${localQuestion.id}-${option.id}`} className="flex-1 cursor-pointer">
                                <Input 
                                    placeholder="نص الخيار" 
                                    value={option.text}
                                    onChange={(e) => handleOptionChange(option.id, e.target.value)}
                                    className="w-full"
                                />
                             </Label>
                             {localQuestion.options.length > 2 && (
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/50 hover:text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteOption(option.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                             )}
                        </div>
                    ))}
                </RadioGroup>
                {localQuestion.options.length < 4 && (
                     <Button variant="outline" size="sm" onClick={addOption}>
                        <PlusCircle className="ml-2 h-4 w-4" />
                        إضافة خيار
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}
