'use client';
import { Button } from "@/components/ui/button";
import { Heading1, Text, Video, Image as ImageIcon, HelpCircle, Paperclip } from "lucide-react";
import type { BlockType } from "@/lib/types";

const blockOptions = [
    { type: 'text' as BlockType, label: 'نص', icon: Text },
    { type: 'heading' as BlockType, label: 'عنوان', icon: Heading1 },
    { type: 'video' as BlockType, label: 'فيديو', icon: Video },
    { type: 'image' as BlockType, label: 'صورة', icon: ImageIcon },
    { type: 'file' as BlockType, label: 'ملف', icon: Paperclip },
    { type: 'quiz' as BlockType, label: 'اختبار', icon: HelpCircle },
];

export function BlockSelector({ onSelect }: { onSelect: (type: BlockType) => void }) {
    return (
        <div className="grid grid-cols-3 gap-1" dir="rtl">
            {blockOptions.map(opt => (
                <Button key={opt.type} variant="ghost" size="sm" onClick={() => onSelect(opt.type)} className="flex flex-col h-auto p-2 gap-1 items-center">
                   <opt.icon className="h-5 w-5" />
                   <span className="text-xs">{opt.label}</span>
                </Button>
            ))}
        </div>
    );
}
