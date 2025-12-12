'use client';

import { CourseBuilderForm } from '@/components/admin/courses/course-builder-form';
import { useCollection, useDoc, useFirestore } from '@/firebase';
import { Department, Course } from '@/lib/types';
import { collection, doc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

export default function EditCoursePage({ params }: { params: { courseId: string } }) {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  const courseRef = firestore ? doc(firestore, 'courses', params.courseId) : null;
  const { data: course, loading: courseLoading } = useDoc<Course>(courseRef);
  
  const { data: departments, loading: departmentsLoading } = useCollection<Department>(
    firestore ? collection(firestore, 'departments') : null
  );

  const handleSaveCourse = async (courseData: Omit<Course, 'id' | 'enrolledUsers'>) => {
    if (!firestore || !course?.id) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(firestore, 'courses', course.id), courseData);
      toast({
        title: 'تم تحديث الدورة بنجاح',
        description: `تم حفظ التغييرات على دورة "${courseData.title}".`,
      });
    } catch (error) {
      console.error('Error updating course:', error);
      toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: 'لم يتم تحديث الدورة. الرجاء المحاولة مرة أخرى.',
      });
    } finally {
        setIsSaving(false);
    }
  };

  if (courseLoading || departmentsLoading) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-12 w-full" />
            <div className="grid gap-6">
                <Skeleton className="h-64 w-full" />
            </div>
        </div>
    );
  }

  if (!course) {
    return <div>لم يتم العثور على الدورة.</div>;
  }

  return (
    <CourseBuilderForm
      initialData={course}
      departments={departments || []}
      onSave={handleSaveCourse}
      departmentsLoading={departmentsLoading}
      isSaving={isSaving}
      setIsSaving={setIsSaving}
    />
  );
}
