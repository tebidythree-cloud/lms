
'use client';

import React from 'react';
import type { CourseUnit } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Video, FileText, MapPin } from 'lucide-react';

function UnitEditor({ unit, onUnitChange, isSaving }: { unit: CourseUnit, onUnitChange: (field: keyof CourseUnit, value: any) => void, isSaving: boolean }) {
    
    const handleInputBlur = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        onUnitChange(name as keyof CourseUnit, value);
    };

    const UnitIcon = {
        video: Video,
        article: FileText,
        'in-person': MapPin,
        quiz: FileText, // Placeholder
    }[unit.type];

    return (
        <div className="p-8 h-full overflow-y-auto">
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
                    <Input key={`title-${unit.id}`} name="title" defaultValue={unit.title} onBlur={handleInputBlur} className="text-lg"/>
                </div>

                {unit.type === 'article' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">المحتوى</label>
                        <Textarea key={`content-${unit.id}`} name="content" defaultValue={unit.content || ''} onBlur={handleInputBlur} rows={15} />
                    </div>
                )}
                {unit.type === 'video' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">رابط الفيديو</label>
                        <Input key={`url-${unit.id}`} name="url" defaultValue={unit.url || ''} onBlur={handleInputBlur} placeholder="https://youtube.com/..." />
                    </div>
                )}
                 {unit.type === 'in-person' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">الموقع</label>
                        <Input key={`location-${unit.id}`} name="location" defaultValue={unit.location || ''} onBlur={handleInputBlur} placeholder="قاعة الاجتماعات الرئيسية" />
                    </div>
                )}
            </div>
        </div>
    );
}

export { UnitEditor };
