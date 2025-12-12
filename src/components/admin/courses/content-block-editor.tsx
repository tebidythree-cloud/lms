'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { ContentBlock, HeadingBlock, ImageBlock, QuizBlock, TextBlock, VideoBlock, FileBlock } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Trash2, UploadCloud, File as FileIcon, Heading1, Heading2, Pilcrow, Bold, List } from 'lucide-react';
import { QuizQuestionEditor } from './quiz-question-editor';
import { PlusCircle } from 'lucide-react';
import Image from 'next/image';

type BlockEditorProps<T extends ContentBlock> = {
    block: T;
    onChange: (updatedBlock: T) => void;
    onDelete: () => void;
};

const commonDeleteButton = (onDelete: () => void) => (
    <Button variant="ghost" size="icon" className="absolute top-1 left-[-40px] h-8 w-8 text-destructive/60 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
    </Button>
);

const FloatingToolbar = ({ editorRef, onFormat }: { editorRef: React.RefObject<HTMLDivElement>, onFormat: (command: string, value?: string) => void }) => {
    const [position, setPosition] = useState({ top: 0, left: 0, opacity: 0 });

    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed || !editorRef.current) {
                setPosition(pos => ({ ...pos, opacity: 0 }));
                return;
            }

            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            const editorRect = editorRef.current.getBoundingClientRect();

            setPosition({
                top: rect.top - editorRect.top - 40, // position above selection
                left: rect.left - editorRect.left + rect.width / 2,
                opacity: 1
            });
        };

        document.addEventListener('selectionchange', handleSelection);
        return () => document.removeEventListener('selectionchange', handleSelection);
    }, [editorRef]);

    return (
        <div 
            className="absolute z-10 -translate-x-1/2 bg-slate-800 text-white rounded-md shadow-lg p-1 flex gap-1 transition-opacity" 
            style={{ top: position.top, left: position.left, opacity: position.opacity }}
            onMouseDown={(e) => e.preventDefault()} // Prevent losing selection
        >
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => onFormat('formatBlock', 'h1')}><Heading1 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => onFormat('formatBlock', 'h2')}><Heading2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => onFormat('formatBlock', 'p')}><Pilcrow className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => onFormat('bold')}><Bold className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-700" onClick={() => onFormat('insertUnorderedList')}><List className="h-4 w-4" /></Button>
        </div>
    );
}

const TextBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<TextBlock>) => {
    const editorRef = useRef<HTMLDivElement>(null);

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        onChange({ ...block, content: e.currentTarget.innerHTML });
    };

    const handleFormat = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            onChange({ ...block, content: editorRef.current.innerHTML });
        }
    };

    return (
        <div className="relative group">
             <FloatingToolbar editorRef={editorRef} onFormat={handleFormat} />
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleInput}
                dangerouslySetInnerHTML={{ __html: block.content }}
                className="w-full border-none focus-visible:ring-0 p-0 text-base resize-none overflow-hidden bg-transparent outline-none prose prose-sm max-w-none"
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
    // Simple regex to extract YouTube video ID
    const getYouTubeId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[7].length == 11) ? match[7] : null;
    }
    const videoId = block.url ? getYouTubeId(block.url) : null;

    return (
        <div className="relative group">
            {videoId ? (
                 <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                    <iframe src={`https://www.youtube.com/embed/${videoId}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full"></iframe>
                </div>
            ): (
                 <div className="aspect-video bg-muted rounded-lg flex items-center justify-center p-4">
                    <Input
                        value={block.url}
                        onChange={(e) => onChange({ ...block, url: e.target.value })}
                        placeholder="الصق رابط فيديو من يوتيوب هنا..."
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
            {block.url ? (
                <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                    <Image src={block.url} alt={block.caption || 'Course image'} layout="fill" objectFit="cover" />
                </div>
            ) : (
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center flex-col gap-2 cursor-pointer hover:bg-muted/80 relative">
                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">انقر للرفع أو اسحب وأفلت صورة</p>
                    {/* Hidden file input */}
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if(file) {
                             onChange({ ...block, url: URL.createObjectURL(file) })
                        }
                    }}/>
                </div>
            )}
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

const FileBlockEditor = ({ block, onChange, onDelete }: BlockEditorProps<FileBlock>) => {
    const formatBytes = (bytes: number, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    return (
        <div className="relative group space-y-2">
            {block.url ? (
                <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted">
                    <FileIcon className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                        <p className="font-semibold truncate">{block.fileName}</p>
                        <p className="text-xs text-muted-foreground">{formatBytes(block.fileSize)}</p>
                    </div>
                     <Button variant="outline" size="sm" asChild>
                        <a href={block.url} target="_blank" rel="noopener noreferrer">تنزيل</a>
                    </Button>
                </div>
            ) : (
                <div className="bg-muted rounded-lg flex items-center justify-center flex-col gap-2 cursor-pointer hover:bg-muted/80 p-6 border-2 border-dashed relative">
                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">انقر لرفع أو اسحب وأفلت ملفًا</p>
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if(file) {
                             onChange({ 
                                 ...block, 
                                 url: URL.createObjectURL(file),
                                 fileName: file.name,
                                 fileSize: file.size,
                                 fileType: file.type
                            })
                        }
                    }}/>
                </div>
            )}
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
                {block.questions.length === 0 && (
                    <div className='text-center text-muted-foreground py-4'>
                        <p>هذه كتلة اختبار فارغة.</p>
                        <Button onClick={addQuestion} variant="link">
                            <PlusCircle className="ml-2 h-4 w-4" />
                            أضف سؤالك الأول
                        </Button>
                    </div>
                )}
                {block.questions.map(q => (
                    <QuizQuestionEditor 
                        key={q.id}
                        question={q}
                        onQuestionChange={(updated) => updateQuestion(q.id, updated)}
                        onDeleteQuestion={() => deleteQuestion(q.id)}
                    />
                ))}
                {block.questions.length > 0 && (
                    <Button onClick={addQuestion} variant="outline">
                        <PlusCircle className="ml-2 h-4 w-4" />
                        إضافة سؤال
                    </Button>
                )}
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
        case 'file':
            return <FileBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        case 'quiz':
            return <QuizBlockEditor block={block} onChange={onChange as any} onDelete={onDelete} />;
        default:
            return <div className="text-destructive">كتلة محتوى غير معروفة</div>;
    }
}
