
'use client';

import type { ContentBlock, HeadingBlock, ImageBlock, QuizBlock, TextBlock, VideoBlock } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Trash2, UploadCloud } from 'lucide-react';
import { QuizQuestionEditor } from './quiz-question-editor';
import { PlusCircle } from 'lucide-react';

type BlockEditorProps<T extends ContentBlock> = {
    block: T;
    onChange: (updatedBlock: T) => void;
    onDelete: () => void;
};

const commonDeleteButton = (onDelete: () => void) => (
    <Button variant="ghost" size="icon" className="absolute top-1 right-[-40px] h-8 w-8 text-destructive/60 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
    </Button>
);

const TextBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<TextBlock>) => {
    return (
        <div className="relative group">
            <Textarea
                value={block.content}
                onChange={(e) => onChange({ ...block, content: e.target.value })}
                placeholder="اكتب هنا..."
                className="w-full border-none focus-visible:ring-0 p-0 text-base resize-none overflow-hidden bg-transparent"
                rows={block.content.split('\n').length || 1}
            />
            {commonDeleteButton(onDelete)}
        </div>
    );
};

const HeadingBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<HeadingBlock>) => {
    const handleLevelChange = (level: 1 | 2 | 3) => {
        onChange({ ...block, level });
    };
    return (
        <div className="relative group flex items-center gap-2">
            <Input
                value={block.content}
                onChange={(e) => onChange({ ...block, content: e.target.value })}
                placeholder="عنوان..."
                className={`border-none focus-visible:ring-0 p-0 bg-transparent h-auto font-bold 
                    ${block.level === 1 && 'text-2xl'} 
                    ${block.level === 2 && 'text-xl'} 
                    ${block.level === 3 && 'text-lg'}`}
            />
            {/* Simple level changer for now */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                {[1, 2, 3].map(level => (
                    <Button key={level} size="sm" variant={block.level === level ? 'secondary' : 'ghost'} onClick={() => handleLevelChange(level as 1 | 2 | 3)}>
                       ع{level}
                    </Button>
                ))}
            </div>
            {commonDeleteButton(onDelete)}
        </div>
    );
};

const VideoBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<VideoBlock>) => {
    return (
        <div className="relative group">
            {block.url ? (
                 <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                    <iframe src={`https://www.youtube.com/embed/${new URL(block.url).searchParams.get('v')}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full"></iframe>
                </div>
            ): (
                 <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <Input
                        value={block.url}
                        onChange={(e) => onChange({ ...block, url: e.target.value })}
                        placeholder="الصق رابط الفيديو هنا (YouTube, Vimeo)..."
                        className="max-w-md text-center"
                    />
                </div>
            )}
            {commonDeleteButton(onDelete)}
        </div>
    );
};

const ImageBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<ImageBlock>) => {
    return (
        <div className="relative group space-y-2">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center flex-col gap-2 cursor-pointer hover:bg-muted/80">
                <UploadCloud className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">انقر للرفع أو اسحب وأفلت صورة</p>
            </div>
             <Input
                value={block.caption}
                onChange={(e) => onChange({ ...block, caption: e.target.value })}
                placeholder="أضف تعليقًا توضيحيًا (اختياري)..."
                className="w-full border-none focus-visible:ring-0 p-0 text-center text-sm text-muted-foreground bg-transparent"
            />
            {commonDeleteButton(onDelete)}
        </div>
    );
};

const QuizBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<QuizBlock>) => {
    
    const handleQuestionsChange = (updatedQuestions: QuizBlock['questions']) => {
        onChange({ ...block, questions: updatedQuestions });
    };

    const addQuestion = () => {
        const newQuestion = {
            id: `q_${Date.now()}`,
            text: '',
            options: [ { id: `opt_${Date.now()}_1`, text: '' }, { id: `opt_${Date.now()}_2`, text: '' } ],
            correctOptionId: ''
        };
        handleQuestionsChange([...block.questions, newQuestion]);
    };

    const updateQuestion = (questionId: string, updatedQuestion: QuizBlock['questions'][0]) => {
        handleQuestionsChange(block.questions.map(q => q.id === questionId ? updatedQuestion : q));
    };

    const deleteQuestion = (questionId: string) => {
        handleQuestionsChange(block.questions.filter(q => q.id !== questionId));
    };
    
    return (
        <div className="relative group bg-card p-4 rounded-lg border">
            <div className="space-y-4">
                {block.questions.map(q => (
                    <QuizQuestionEditor 
                        key={q.id}
                        question={q}
                        onQuestionChange={(updated) => updateQuestion(q.id, updated)}
                        onDeleteQuestion={() => deleteQuestion(q.id)}
                        onSave={() => {}} // onSave is handled by onBlur in the child
                    />
                ))}
                <Button onClick={addQuestion} variant="outline">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إضافة سؤال
                </Button>
            </div>
            {commonDeleteButton(onDelete)}
        </div>
    );
};


export function ContentBlockEditor({ block, onChange, onDelete }: BlockEditorProps<ContentBlock>) {
    switch (block.type) {
        case 'text':
            return <TextBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        case 'heading':
            return <HeadingBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        case 'video':
            return <VideoBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        case 'image':
            return <ImageBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        case 'quiz':
            return <QuizBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        default:
            return <div className="text-destructive">كتلة محتوى غير معروفة</div>;
    }
}

    