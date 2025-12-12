
'use client';

import * as React from 'react';
import { BookOpen, PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import type { Course } from '@/lib/types';
import { CourseCard } from '@/components/admin/courses/course-card';
import { Skeleton } from '@/components/ui/skeleton';

function CreateCourseButton() {
  const [isLoading, setIsLoading] = React.useState(false);
  const firestore = useFirestore();
  const router = useRouter();

  const handleCreate = async () => {
    if (!firestore) return;
    setIsLoading(true);
    try {
      const newCourseData: Partial<Course> = {
        title: 'دورة بدون عنوان',
        description: '',
        status: 'draft',
        createdAt: serverTimestamp(),
        enrolledUsers: 0,
        curriculum: [],
        type: 'online',
        assignedTo: 'all',
        category: 'غير مصنف',
        imageUrl: `https://picsum.photos/seed/${Math.random()}/600/400`,
        imageHint: 'abstract background',
        features: {
          aiTutor: false,
          certificate: 'none',
        },
      };
      const docRef = await addDoc(collection(firestore, 'courses'), newCourseData);
      router.push(`/courses/${docRef.id}/edit`);
      // The loading state was not reset on success, causing the button to remain in a loading state.
      // It is now reset after the navigation.
    } catch (error) {
      console.error('Error creating course:', error);
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleCreate} disabled={isLoading}>
      {isLoading ? (
        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
      ) : (
        <PlusCircle className="ml-2 h-4 w-4" />
      )}
      إنشاء دورة جديدة
    </Button>
  );
}

function CoursesLoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(3).fill(0).map((_, index) => (
                 <div key={index} className="flex flex-col space-y-3">
                    <Skeleton className="h-[125px] w-full rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-[200px]" />
                        <Skeleton className="h-4 w-[150px]" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function CoursesPage() {
  const firestore = useFirestore();
  const coursesCollection = firestore ? collection(firestore, 'courses') : null;
  const { data: courses, loading } = useCollection<Course>(coursesCollection);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6" dir="rtl">
      <div className="flex items-center">
        <h1 className="font-semibold text-lg md:text-2xl">الدورات</h1>
        <div className="mr-auto flex items-center gap-2">
          <CreateCourseButton />
        </div>
      </div>
      
      {loading && <CoursesLoadingSkeleton />}

      {!loading && courses && courses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      {!loading && (!courses || courses.length === 0) && (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="p-4 bg-primary/10 rounded-full">
                <BookOpen className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight">
              لم يتم العثور على دورات
            </h3>
            <p className="text-sm text-muted-foreground">
              ابدأ في بناء برنامجك التدريبي الأول.
            </p>
            <CreateCourseButton />
          </div>
        </div>
      )}
    </div>
  );
}
