
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { PlusCircle, Users, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { Course } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

function CourseCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <CardHeader className="p-0">
        <Skeleton className="h-[150px] w-full rounded-t-lg" />
      </CardHeader>
      <CardContent className="flex-1 p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-6 w-16" />
      </CardFooter>
    </Card>
  );
}


function EmptyState({ onCreateFirst }: { onCreateFirst: () => void }) {
  return (
    <div dir="rtl" className="text-center p-8 border-2 border-dashed rounded-xl flex flex-col items-center gap-4">
        <FileText className="w-16 h-16 text-muted-foreground" />
        <h3 className="text-xl font-semibold">لم يتم إنشاء أي دورات بعد</h3>
        <p className="text-muted-foreground">ابدأ ببناء مكتبة المحتوى التعليمي الخاصة بك.</p>
        <Button onClick={onCreateFirst}>
            <PlusCircle className="ml-2 h-4 w-4" />
            أنشئ دورتك الأولى
        </Button>
    </div>
  )
}

function CourseCard({ course }: { course: Course }) {
  const statusVariant = course.status === 'published' ? 'default' : 'secondary';
  const statusText = course.status === 'published' ? 'منشورة' : 'مسودة';

  return (
    <Card dir="rtl" className="flex flex-col overflow-hidden transition-all hover:shadow-lg text-right">
      <CardHeader className="p-0 relative h-40">
        <Image
          alt={course.title}
          className="object-cover"
          fill
          src={course.imageUrl || `https://picsum.photos/seed/${course.id}/400/200`}
          data-ai-hint={course.imageHint}
        />
         <div className="absolute top-2 left-2">
           <Badge variant={statusVariant}>{statusText}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-1">
        <CardTitle className="text-lg font-bold mb-1 line-clamp-2">{course.title}</CardTitle>
        <CardDescription className="text-sm">
            <Badge variant="outline">{course.category}</Badge>
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{course.enrolledUsers || 0} متعلم</span>
        </div>
        {/* The "Manage" button has been removed as requested */}
      </CardFooter>
    </Card>
  );
}


export default function CoursesPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { data: courses, loading } = useCollection<Course>(firestore ? collection(firestore, 'courses') : null);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateCourse = async () => {
    if (!firestore) return;
    setIsCreating(true);
    try {
      const newCourseData = {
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
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(
        collection(firestore, 'courses'),
        newCourseData
      );
      toast({
        title: 'تم إنشاء الدورة بنجاح',
        description: `تم إنشاء دورة "${newCourseData.title}" وهي جاهزة للتعديل.`,
      });
      // Navigation to the edit page is disabled as per the new instructions.
      // The user will remain on the course list page.
    } catch (error) {
      console.error('Error creating new draft course:', error);
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'لم نتمكن من إنشاء الدورة الجديدة.',
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  return (
    <div dir="rtl" className="space-y-6">
        <div className="flex items-center justify-between">
            <div className="text-right">
                <h2 className="text-3xl font-bold tracking-tight">إدارة الدورات</h2>
                <p className="text-muted-foreground">
                إنشاء وتعديل الدورات التدريبية المتاحة في المنصة.
                </p>
            </div>
            <Button onClick={handleCreateCourse} disabled={isCreating} size="sm" className="gap-1">
                {isCreating ? (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                ) : (
                    <PlusCircle className="ml-2 h-4 w-4" />
                )}
                إضافة دورة جديدة
            </Button>
        </div>
        
        {loading && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => <CourseCardSkeleton key={i} />)}
            </div>
        )}

        {!loading && courses && courses.length > 0 && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {courses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                ))}
            </div>
        )}

        {!loading && (!courses || courses.length === 0) && (
            <EmptyState onCreateFirst={handleCreateCourse}/>
        )}
    </div>
  );
}
