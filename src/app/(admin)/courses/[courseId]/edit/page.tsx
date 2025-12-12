
'use client';

import React, { use, useMemo, useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { useFirestore, useDoc } from '@/firebase';
import type { Course } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Eye, Settings } from 'lucide-react';
import { CourseSettingsSheet } from '@/components/admin/courses/course-settings-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { CurriculumBuilder } from '@/components/admin/courses/curriculum-builder';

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

  useEffect(() => {
    if (course) {
      setTitle(course.title);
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

        {/* Main Canvas */}
        <main className="flex-1 p-6 overflow-auto">
            <div className="max-w-4xl mx-auto">
                <CurriculumBuilder course={course} courseRef={courseRef!} setCourse={setCourse} />
            </div>
        </main>
        
        {/* Settings Sheet */}
        <CourseSettingsSheet
            open={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            course={course}
        />
    </div>
  );
}

