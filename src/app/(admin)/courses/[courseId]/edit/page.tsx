

'use client';

import React, { use, useMemo, useState, useEffect } from 'react';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useFirestore, useDoc } from '@/firebase';
import type { Course, CourseSection, CourseUnit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Eye, Settings, PlusCircle, BookText, GripVertical } from 'lucide-react';
import { CourseSettingsSheet } from '@/components/admin/courses/course-settings-sheet';
import { Skeleton } from '@/components/ui/skeleton';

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
  
  const { data: course, loading: courseLoading } = useDoc<Course>(courseRef);

  const [title, setTitle] = useState(course?.title || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);

  useEffect(() => {
    if (course) {
      setTitle(course.title);
    }
  }, [course]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleTitleBlur = async () => {
    if (course && course.title !== title && firestore) {
      setIsSaving(true);
      try {
        await updateDoc(courseRef!, { title: title });
      } catch (error) {
        console.error('Failed to update title', error);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleAddSection = async () => {
    if (!courseRef) return;
    const newSection: CourseSection = {
        id: `section_${Date.now()}`,
        title: 'قسم بدون عنوان',
        units: [],
    };
    try {
        await updateDoc(courseRef, {
            curriculum: arrayUnion(newSection)
        });
    } catch (error) {
        console.error('Error adding section:', error);
    }
  }

  const handleAddUnit = async (sectionId: string) => {
    if (!course || !courseRef) return;

    const newUnit: CourseUnit = {
        id: `unit_${Date.now()}`,
        title: 'وحدة بدون عنوان',
        type: 'article',
    };

    const updatedCurriculum = course.curriculum.map(section => {
        if (section.id === sectionId) {
            return {
                ...section,
                units: [...section.units, newUnit]
            };
        }
        return section;
    });

    try {
        await updateDoc(courseRef, {
            curriculum: updatedCurriculum
        });
    } catch (error) {
        console.error('Error adding unit:', error);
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
    <div className="h-full flex flex-col bg-background" dir="rtl">
        {/* Header */}
        <header className="flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
            <div className="flex-1 flex items-center gap-2">
            {isSaving && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
            <Input
                value={title}
                onChange={handleTitleChange}
                onBlur={handleTitleBlur}
                className="text-xl font-semibold border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto"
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

        <div className="flex-1 flex min-h-0">
            {/* Right Panel: Curriculum Builder */}
            <aside className="w-80 border-l overflow-y-auto p-4 space-y-4">
                <Button onClick={handleAddSection} className="w-full">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إضافة قسم
                </Button>
                
                {(!course.curriculum || course.curriculum.length === 0) ? (
                    <div className="text-center text-muted-foreground p-8">
                        <p>ابدأ ببناء دورتك عن طريق إضافة قسم.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {course.curriculum.map((section, index) => (
                            <div key={section.id}>
                                <div className='flex items-center gap-2 group'>
                                    <GripVertical className='h-4 w-4 text-muted-foreground/50 cursor-grab group-hover:opacity-100 opacity-0' />
                                    <h3 className="text-lg font-semibold flex-1">
                                        {index + 1}. {section.title}
                                    </h3>
                                </div>
                                <div className='pr-6 mt-2 space-y-2'>
                                    {section.units.map(unit => (
                                        <div key={unit.id} className='flex items-center gap-2 group p-2 rounded-md hover:bg-muted cursor-pointer' onClick={() => setSelectedUnit(unit.id)}>
                                            <BookText className='h-4 w-4 text-muted-foreground' />
                                            <span className='flex-1'>{unit.title}</span>
                                        </div>
                                    ))}
                                     <Button variant="ghost" size="sm" className="w-full justify-start pr-0" onClick={() => handleAddUnit(section.id)}>
                                        <PlusCircle className="ml-2 h-4 w-4" />
                                        إضافة وحدة
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </aside>

            {/* Left Panel: Content Editor */}
            <main className="flex-1 p-6 overflow-auto bg-slate-50">
                {!selectedUnit ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center h-full">
                        <div className="p-4 bg-primary/10 rounded-full mb-4">
                            <BookText className="h-10 w-10 text-primary" />
                        </div>
                        <h3 className="text-2xl font-bold tracking-tight">
                            محرر المحتوى
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            اختر وحدة من المنهج الدراسي على اليمين لبدء التحرير.
                        </p>
                    </div>
                ) : (
                    <div>
                        {/* Unit Editor will go here */}
                        <h2 className="text-2xl font-bold">تحرير الوحدة: {selectedUnit}</h2>
                    </div>
                )}
            </main>
        </div>

        {/* Settings Sheet */}
        <CourseSettingsSheet
            open={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            course={course}
        />
    </div>
  );
}
