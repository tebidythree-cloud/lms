'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { doc, updateDoc, DocumentReference } from 'firebase/firestore';
import { useFirestore, useDoc } from '@/firebase';
import type { Course, CourseUnit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Eye, Settings, ArrowLeft, Save } from 'lucide-react';
import { CourseSettingsSheet } from '@/components/admin/courses/course-settings-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { CurriculumBuilder } from '@/components/admin/courses/curriculum-builder';
import { AiCurriculumGenerator } from '@/components/admin/courses/ai-curriculum-generator';
import { UnitEditor } from '@/components/admin/courses/unit-editor';
import { useToast } from '@/hooks/use-toast';
import { produce } from 'immer';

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


export default function EditCoursePage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const courseRef = useMemo(
    () => (firestore && courseId ? doc(firestore, 'courses', courseId) as DocumentReference<Course> : null),
    [firestore, courseId]
  );
  
  const { data: course, loading: courseLoading } = useDoc<Course>(courseRef);

  const [localCourse, setLocalCourse] = useState<Course | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<CourseUnit | null>(null);
  
  const hasChanges = useMemo(() => {
    if (!course || !localCourse) return false;
    return JSON.stringify(course) !== JSON.stringify(localCourse);
  }, [course, localCourse]);


  useEffect(() => {
    // Sync from Firestore to local state only when `course` data arrives and `localCourse` is not yet set.
    if (course && !localCourse) { 
        setLocalCourse(course);
    }
  }, [course, localCourse]);
  
  useEffect(() => {
    // This effect ensures the `selectedUnit` is always the one from the `localCourse` state.
    if (localCourse) {
        if (!selectedUnit) {
            // If no unit is selected, select the first one by default
            const firstUnit = localCourse.curriculum?.[0]?.units?.[0];
            if (firstUnit) setSelectedUnit(firstUnit);
            return;
        }

        const unitFromState = localCourse.curriculum
            .flatMap(s => s.units)
            .find(u => u.id === selectedUnit.id);

        if (unitFromState && JSON.stringify(unitFromState) !== JSON.stringify(selectedUnit)) {
            setSelectedUnit(unitFromState);
        } else if (!unitFromState) {
             const firstUnit = localCourse.curriculum?.[0]?.units?.[0];
             setSelectedUnit(firstUnit || null);
        }
    }
}, [localCourse, selectedUnit]);


  const handleSetCourse = useCallback((updater: (draft: Course) => void) => {
    setLocalCourse(prev => {
        if (!prev) return null;
        return produce(prev, updater);
    })
  }, []);


  const handleSave = async () => {
    if (!courseRef || !localCourse || !hasChanges) return;
    
    setIsSaving(true);
    let saveTimeout: NodeJS.Timeout;

    try {
        saveTimeout = setTimeout(() => {
            setIsSaving(false);
            toast({
                variant: 'destructive',
                title: 'خطأ: استغرق الحفظ وقتًا طويلاً',
                description: 'فشلت عملية المزامنة. قد تكون هناك مشكلة في الاتصال أو حلقة لانهائية في تحديث البيانات. يرجى تحديث الصفحة والمحاولة مرة أخرى.',
                duration: 9000
            });
        }, 8000); // 8 seconds timeout

      const { id, ...courseToSave } = localCourse;
      await updateDoc(courseRef, courseToSave);
      
      clearTimeout(saveTimeout);
      
      // IMPORTANT: After saving, the `useDoc` hook will provide the updated `course` data.
      // `useEffect` will then sync it to `localCourse`, making `hasChanges` false.
      // We don't need to manually set localCourse here.
      
      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ التغييرات على الدورة.",
      });

    } catch (error) {
        clearTimeout(saveTimeout!);
        console.error('Failed to save course', error);
        toast({
            variant: 'destructive',
            title: "خطأ في الحفظ",
            description: "لم نتمكن من حفظ التغييرات. يرجى المحاولة مرة أخرى.",
        });
    } finally {
      if (saveTimeout!) clearTimeout(saveTimeout);
      setIsSaving(false);
    }
  };
  
  const handleUnitChange = useCallback((updater: React.SetStateAction<CourseUnit>) => {
    handleSetCourse(draft => {
        if (!selectedUnit) return;
        
        const section = draft.curriculum.find(s => s.units.some(u => u.id === selectedUnit.id));
        if(!section) return;

        const unitIndex = section.units.findIndex(u => u.id === selectedUnit.id);
        if(unitIndex === -1) return;

        const originalUnit = section.units[unitIndex];
        const newUnit = typeof updater === 'function' ? updater(originalUnit as CourseUnit) : updater;
        section.units[unitIndex] = newUnit;
    });
  }, [selectedUnit, handleSetCourse]);
  
  
  const hasCurriculum = localCourse && localCourse.curriculum && localCourse.curriculum.length > 0;

  if (courseLoading || !localCourse) {
    return <StudioLoadingSkeleton />;
  }

  return (
    <div className="h-full flex flex-col bg-slate-50" dir="rtl">
        {/* Header */}
        <header className="flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 shrink-0">
            <div className="flex-1 flex items-center gap-2">
            {(isSaving) && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
             <Input
                value={localCourse.title}
                onChange={(e) => {
                    handleSetCourse(draft => { draft.title = e.target.value });
                }}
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
            <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
              {isSaving ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
              حفظ
            </Button>
            </div>
        </header>

        {/* Main Two-Column Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-[350px_1fr] overflow-hidden">
            
            {/* Curriculum Sidebar (Left) */}
            <aside className="border-l bg-background p-6 overflow-y-auto">
                 <CurriculumBuilder
                    course={localCourse}
                    setCourse={handleSetCourse}
                    onSelectUnit={setSelectedUnit}
                    selectedUnitId={selectedUnit?.id}
                />
            </aside>

            {/* Main Canvas (Right) */}
            <main className="flex-1 overflow-y-auto bg-white">
                {!hasCurriculum ? (
                    <AiCurriculumGenerator 
                        title={localCourse.title}
                        description={localCourse.description}
                        onGenerate={async (curriculum) => {
                            if (courseRef) {
                                await updateDoc(courseRef, { curriculum, description: localCourse.description || '' });
                            }
                        }}
                    />
                ) : selectedUnit ? (
                    <UnitEditor 
                        key={selectedUnit.id}
                        unit={selectedUnit} 
                        onUnitChange={handleUnitChange}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="p-4 bg-muted rounded-full mb-4">
                            <ArrowLeft className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold">ابدأ التحرير</h3>
                        <p className="text-muted-foreground max-w-xs">
                            حدد وحدة من المنهج الدراسي على اليسار لبدء إضافة المحتوى أو تحريره.
                        </p>
                    </div>
                )}
            </main>
            
        </div>
        
        {/* Settings Sheet (remains a sheet) */}
        {localCourse && (
            <CourseSettingsSheet
                open={isSettingsOpen}
                onOpenChange={setIsSettingsOpen}
                course={localCourse}
                onCourseChange={setLocalCourse}
            />
        )}
    </div>
  );
}
