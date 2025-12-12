
'use client';

import React, { use, useMemo, useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { useFirestore, useDoc } from '@/firebase';
import type { Course, CourseUnit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Eye, Settings, ArrowRight, Video, FileText, MapPin } from 'lucide-react';
import { CourseSettingsSheet } from '@/components/admin/courses/course-settings-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { CurriculumBuilder } from '@/components/admin/courses/curriculum-builder';
import { UnitEditorSheet } from '@/components/admin/courses/unit-editor-sheet'; // We'll adapt this

function StudioLoadingSkeleton() {
    return (
      <div className="p-6 h-full flex flex-col gap-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-64" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-10 rounded-md" />
            <Skeleton className="h-10 w-10 rounded-md" />
            <Skeleton className="h-10 w-24 rounded-md" />
          </div>
        </div>
        <div className="flex-1 rounded-lg border-2 border-dashed flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-center">
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-6 w-48" />
                 <Skeleton className="h-10 w-32" />
            </div>
        </div>
      </div>
    );
}

function UnitEditor({ unit, onSave }: { unit: CourseUnit, onSave: (unit: CourseUnit) => void }) {
    // This component will now live inside the main canvas
    // It's a simplified version of the old UnitEditorSheet logic
    const [editedUnit, setEditedUnit] = useState(unit);

    useEffect(() => {
        setEditedUnit(unit);
    }, [unit]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setEditedUnit(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        onSave(editedUnit);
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
            </div>
            
            <div className="space-y-6 max-w-2xl">
                <div className="space-y-2">
                    <label className="text-sm font-medium">عنوان الوحدة</label>
                    <Input name="title" value={editedUnit.title} onChange={handleInputChange} className="text-lg"/>
                </div>

                {unit.type === 'article' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">المحتوى</label>
                        <Textarea name="content" value={editedUnit.content || ''} onChange={handleInputChange} rows={15} />
                    </div>
                )}
                {unit.type === 'video' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">رابط الفيديو</label>
                        <Input name="url" value={editedUnit.url || ''} onChange={handleInputChange} placeholder="https://youtube.com/..." />
                    </div>
                )}
                 {unit.type === 'in-person' && (
                     <div className="space-y-2">
                        <label className="text-sm font-medium">الموقع</label>
                        <Input name="location" value={editedUnit.location || ''} onChange={handleInputChange} placeholder="قاعة الاجتماعات الرئيسية" />
                    </div>
                )}

                <Button onClick={handleSave}>حفظ التغييرات</Button>
            </div>
        </div>
    );
}

export default function EditCoursePage({ params }: { params: { courseId: string } }) {
  const { courseId } = use(params);
  const firestore = useFirestore();
  
  const courseRef = useMemo(
    () => (firestore && courseId ? doc(firestore, 'courses', courseId) : null),
    [firestore, courseId]
  );
  
  const { data: course, loading: courseLoading, setData: setCourse } = useDoc<Course>(courseRef);

  const [title, setTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<CourseUnit | null>(null);

  useEffect(() => {
    if (course) {
      setTitle(course.title);
      // If a unit was selected, find its latest version in the updated course
      if (selectedUnit) {
          const newUnitVersion = course.curriculum?.flatMap(s => s.units).find(u => u.id === selectedUnit.id);
          setSelectedUnit(newUnitVersion || null);
      }
    }
  }, [course]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleTitleBlur = async () => {
    if (course && course.title !== title && firestore && courseRef) {
      setIsSaving(true);
      try {
        await updateDoc(courseRef, { title: title });
      } catch (error) {
        console.error('Failed to update title', error);
      } finally {
        setIsSaving(false);
      }
    }
  };
  
  const handleUnitUpdate = async (updatedUnit: CourseUnit) => {
    if (!course || !courseRef) return;
    const updatedCurriculum = course.curriculum.map(section => ({
        ...section,
        units: section.units.map(unit =>
            unit.id === updatedUnit.id ? { ...updatedUnit, isDraft: false } : unit
        )
    }));

    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    // Firestore listener will update the course state, which will update the editor
    setCourse(prev => prev ? ({ ...prev, curriculum: updatedCurriculum }) : null);
  };

  if (courseLoading) {
    return <StudioLoadingSkeleton />;
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>لم يتم العثور على الدورة.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50" dir="rtl">
        {/* Header */}
        <header className="flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 shrink-0">
            <div className="flex-1 flex items-center gap-2">
            {isSaving && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
            <Input
                value={title}
                onChange={handleTitleChange}
                onBlur={handleTitleBlur}
                className="text-xl font-semibold border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto bg-transparent"
                placeholder="دورة بدون عنوان"
            />
            </div>
            <div className="flex items-center gap-2">
            <Button variant="outline" size="icon">
                <Eye className="h-4 w-4" />
                <span className="sr-only">معاينة</span>
            </Button>
            <Button variant="outline" size="icon" onClick={() => setIsSettingsOpen(true)}>
                <Settings className="h-4 w-4" />
                <span className="sr-only">الإعدادات</span>
            </Button>
            <Button>نشر</Button>
            </div>
        </header>

        {/* Main Two-Column Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_400px] overflow-hidden">
            {/* Main Canvas */}
            <main className="flex-1 overflow-y-auto bg-white">
                {selectedUnit ? (
                    <UnitEditor unit={selectedUnit} onSave={handleUnitUpdate} />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="p-4 bg-muted rounded-full mb-4">
                            <ArrowRight className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold">ابدأ التحرير</h3>
                        <p className="text-muted-foreground max-w-xs">
                            حدد وحدة من المنهج الدراسي على اليمين لبدء إضافة المحتوى أو تحريره.
                        </p>
                    </div>
                )}
            </main>

            {/* Curriculum Sidebar */}
            <aside className="border-r bg-background p-6 overflow-y-auto">
                 <CurriculumBuilder
                    course={course}
                    courseRef={courseRef}
                    setCourse={setCourse}
                    onSelectUnit={setSelectedUnit}
                    selectedUnitId={selectedUnit?.id}
                />
            </aside>
        </div>
        
        {/* Settings Sheet (remains a sheet) */}
        <CourseSettingsSheet
            open={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            course={course}
        />
    </div>
  );
}
