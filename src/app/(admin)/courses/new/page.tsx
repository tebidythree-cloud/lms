'use client';

import { CourseBuilderForm } from '@/components/admin/courses/course-builder-form';
import { useCollection, useFirestore } from '@/firebase';
import { Department } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { addDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { Course } from '@/lib/types';
import { useState } from 'react';

export default function NewCoursePage() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const { data: departments, loading: departmentsLoading } = useCollection<Department>(
    firestore ? collection(firestore, 'departments') : null
  );

  const handleSaveCourse = async (courseData: Omit<Course, 'id' | 'enrolledUsers'>) => {
    if (!firestore) return;
    setIsSaving(true);
    try {
      const courseWithDefaults = {
        ...courseData,
        enrolledUsers: 0,
      };
      const docRef = await addDoc(collection(firestore, 'courses'), courseWithDefaults);
      toast({
        title: 'تم حفظ الدورة بنجاح',
        description: `تم إنشاء دورة "${courseData.title}".`,
      });
      router.push(`/courses/${docRef.id}/edit`);
    } catch (error) {
      console.error('Error creating course:', error);
      toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: 'لم يتم حفظ الدورة. الرجاء المحاولة مرة أخرى.',
      });
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <CourseBuilderForm
      departments={departments || []}
      onSave={handleSaveCourse}
      departmentsLoading={departmentsLoading}
      isSaving={isSaving}
      setIsSaving={setIsSaving}
    />
  );
}
