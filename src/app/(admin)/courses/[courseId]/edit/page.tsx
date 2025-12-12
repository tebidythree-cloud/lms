'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { doc, updateDoc } from 'firebase/firestore';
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
    () => (firestore && courseId ? doc(firestore, 'courses', courseId) : null),
    [firestore, courseId]
  );
  
  const { data: course, loading: courseLoading } = useDoc<Course>(courseRef);

  const [localCourse, setLocalCourse] = useState<Course | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<CourseUnit | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (course) {
      // Initialize local state only when course data from firestore arrives or changes
      setLocalCourse(course);

      // If a unit is selected, find its latest version in the new course data
      if (selectedUnit) {
          const newUnitVersion = course.curriculum?.flatMap(s => s.units).find(u => u.id === selectedUnit.id);
          if (newUnitVersion) {
            setSelectedUnit(newUnitVersion);
          } else {
            // The unit was deleted from the curriculum, so deselect it in the UI
            setSelectedUnit(null); 
          }
      } else if (course.curriculum?.length > 0 && course.curriculum[0].units.length > 0) {
        // If no unit is selected, select the first one by default
        setSelectedUnit(course.curriculum[0].units[0]);
      } else {
        setSelectedUnit(null);
      }
    }
  }, [course]);
  
  useEffect(() => {
      // Compare course from Firestore with local state to detect changes
      if(course && localCourse) {
        // A deep comparison is needed here. Simple JSON.stringify can have key order issues.
        // For simplicity, we'll stick with it, but a robust solution would use a deep-diff library.
        const remoteJson = JSON.stringify(course);
        const localJson = JSON.stringify(localCourse);
        setHasChanges(remoteJson !== localJson);
      } else {
        setHasChanges(false);
      }
  }, [course, localCourse]);


  const handleLocalCourseChange = (updater: React.SetStateAction<Course>) => {
    setLocalCourse(prevCourse => {
        if (!prevCourse) return null; // Should not happen if course is loaded
        if (typeof updater === 'function') {
            return updater(prevCourse);
        }
        return updater;
    });
  }

  const handleSave = async () => {
    if (!courseRef || !localCourse || !hasChanges) return;
    
    setIsSaving(true);
    try {
      // Omit id from the data being saved to avoid Firestore errors
      const { id, ...courseToSave } = localCourse;
      await updateDoc(courseRef, courseToSave);
      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ التغييرات على الدورة.",
      });
    } catch (error) {
      console.error('Failed to save course', error);
      toast({
        variant: 'destructive',
        title: "خطأ في الحفظ",
        description: "لم نتمكن من حفظ التغييرات. يرجى المحاولة مرة أخرى.",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const setCourseData = (updater: React.SetStateAction<Course | null>) => {
    if (typeof updater === 'function') {
      setLocalCourse(prev => prev ? updater(prev) : null);
    } else {
      setLocalCourse(updater);
    }
  };

  const handleUnitChange = (updater: React.SetStateAction<CourseUnit>) => {
    if (!localCourse || !selectedUnit) return;
  
    const unitId = selectedUnit.id;
  
    setLocalCourse(prevCourse => {
      if (!prevCourse) return null;
      
      const newUnit = typeof updater === 'function' ? updater(selectedUnit) : updater;
      
      const updatedCurriculum = prevCourse.curriculum.map(section => ({
          ...section,
          units: section.units.map(unit => 
              unit.id === unitId ? newUnit : unit
          )
      }));
  
      const updatedCourse = { ...prevCourse, curriculum: updatedCurriculum };
      
      // Also update the selectedUnit state to keep it in sync
      setSelectedUnit(newUnit);
      
      return updatedCourse;
    });
  };
  
  const hasCurriculum = localCourse && localCourse.curriculum && localCourse.curriculum.length > 0;

  if (courseLoading) {
    return <StudioLoadingSkeleton />;
  }

  if (!localCourse) {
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
            {(isSaving) && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
             <Input
                value={localCourse.title}
                onChange={(e) => setLocalCourse({...localCourse, title: e.target.value})}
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
                    courseRef={courseRef}
                    setCourse={setCourseData}
                    onSelectUnit={setSelectedUnit}
                    selectedUnitId={selectedUnit?.id}
                />
            </aside>

            {/* Main Canvas (Right) */}
            <main className="flex-1 overflow-y-auto bg-white">
                {!hasCurriculum ? (
                    <AiCurriculumGenerator course={localCourse} courseRef={courseRef} />
                ) : selectedUnit ? (
                    <UnitEditor 
                        key={selectedUnit.id}
                        unit={selectedUnit} 
                        onUnitChange={handleUnitChange as any}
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
        <CourseSettingsSheet
            open={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            course={localCourse}
            onCourseChange={handleLocalCourseChange as any}
        />
    </div>
  );
}
