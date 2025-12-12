'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Course } from '@/lib/types';

// This is a transitional page that creates a new draft course and redirects to the editor.
export default function NewCoursePage() {
  const firestore = useFirestore();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(true);

  useEffect(() => {
    if (!firestore) return;

    const createNewDraftCourse = async () => {
      try {
        const newCourseData: Omit<Course, 'id'> = {
          title: 'دورة جديدة بدون عنوان',
          description: 'ابدأ في إضافة وصف لدورتك.',
          category: 'عام',
          type: 'online',
          status: 'draft',
          assignedTo: 'all',
          imageUrl: '',
          imageHint: '',
          features: {
            aiTutor: false,
            certificate: 'none',
          },
          enrolledUsers: 0,
          curriculum: [],
        };
        const docRef = await addDoc(
          collection(firestore, 'courses'),
          newCourseData
        );
        // Redirect to the new unified editor page
        router.replace(`/courses/${docRef.id}/edit`);
      } catch (error) {
        console.error('Error creating new draft course:', error);
        // Handle error, maybe show a toast and redirect back to courses list
        router.push('/courses');
      }
    };

    createNewDraftCourse();
  }, [firestore, router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <p>جاري إنشاء دورة جديدة...</p>
      </div>
    </div>
  );
}

    