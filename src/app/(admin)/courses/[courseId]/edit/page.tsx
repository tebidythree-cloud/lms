
'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useCollection, useDoc, useFirestore } from '@/firebase';
import type { Course, Department } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseBuilderForm } from '@/components/admin/courses/course-builder-form';
import { CurriculumBuilder } from '@/components/admin/courses/curriculum-builder';
import { CourseStudioHeader } from '@/components/admin/courses/course-studio-header';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const courseUnitSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['video', 'article', 'in-person']),
  duration: z.number().optional(),
  url: z.string().optional(),
  content: z.string().optional(),
  location: z.string().optional(),
  instructor: z.string().optional(),
  startTime: z
    .date()
    .or(z.string())
    .optional()
    .transform((arg) => (arg ? new Date(arg) : undefined)),
  endTime: z
    .date()
    .or(z.string())
    .optional()
    .transform((arg) => (arg ? new Date(arg) : undefined)),
  capacity: z.number().optional(),
});

const courseSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  units: z.array(courseUnitSchema),
});

const formSchema = z.object({
  title: z.string().min(3, 'العنوان مطلوب ويجب أن يكون 3 أحرف على الأقل.'),
  description: z.string().min(10, 'الوصف مطلوب ويجب أن يكون 10 أحرف على الأقل.'),
  category: z.string().min(2, 'الفئة مطلوبة.'),
  type: z.enum(['online', 'in-person', 'hybrid'], {
    required_error: 'الرجاء تحديد نوع الدورة.',
  }),
  status: z.enum(['draft', 'published']),
  assignedTo: z.union([
    z.literal('all'),
    z.array(z.string()).min(1, 'الرجاء تحديد قسم واحد على الأقل.'),
  ]),
  features: z.object({
    aiTutor: z.boolean(),
    certificate: z.enum(['none', 'standard', 'gold']),
  }),
  imageUrl: z.string().optional(),
  imageHint: z.string().optional(),
  curriculum: z.array(courseSectionSchema).optional(),
});

type CourseFormValues = z.infer<typeof formSchema>;

export default function EditCoursePage({
  params,
}: {
  params: { courseId: string };
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const courseId = params.courseId;

  // Data fetching
  const courseRef = useMemo(
    () => (firestore ? doc(firestore, 'courses', courseId) : null),
    [firestore, courseId]
  );
  const { data: course, loading: courseLoading } = useDoc<Course>(courseRef);
  const { data: departments, loading: departmentsLoading } =
    useCollection<Department>(
      firestore ? collection(firestore, 'departments') : null
    );

  // Form handling
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(formSchema),
  });

  // Effect to reset form when initial data loads
  useEffect(() => {
    if (course) {
      const defaultValues = {
        title: course.title || '',
        description: course.description || '',
        category: course.category || '',
        type: course.type || 'online',
        status: course.status || 'draft',
        assignedTo: course.assignedTo || 'all',
        features: {
          aiTutor: course.features?.aiTutor || false,
          certificate: course.features?.certificate || 'none',
        },
        imageUrl: course.imageUrl || '',
        imageHint: course.imageHint || '',
        curriculum: course.curriculum || [],
      };
      form.reset(defaultValues);
    }
  }, [course, form]);

  const handleSaveCourse = async (values: CourseFormValues) => {
    if (!firestore || !course?.id) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(firestore, 'courses', course.id), values);
      toast({
        title: 'تم تحديث الدورة بنجاح',
        description: `تم حفظ التغييرات على دورة "${values.title}".`,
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
      setIsSettingsOpen(false); // Close sheet on save
    }
  };
  
   const handleSaveCurriculum = async (curriculum: any) => {
    if (!firestore || !course?.id) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(firestore, 'courses', course.id), { curriculum });
       toast({
        title: 'تم تحديث المنهج بنجاح',
      });
    } catch (error) {
       console.error('Error updating curriculum:', error);
      toast({
        variant: 'destructive',
        title: 'خطأ في تحديث المنهج',
      });
    }
     finally {
      setIsSaving(false);
    }
  };

  if (courseLoading) {
    return (
      <div className="space-y-6 p-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!course) {
    return <div className="p-8">لم يتم العثور على الدورة.</div>;
  }

  return (
    <div dir="rtl" className="flex flex-1 flex-col">
      <CourseStudioHeader
        courseTitle={course.title}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 p-4 sm:px-6 sm:py-0">
        <CurriculumBuilder
          control={form.control}
          onSave={handleSaveCurriculum}
        />
      </main>

      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <SheetContent
          side="left"
          className="w-full sm:max-w-2xl overflow-y-auto p-0"
        >
          <CourseBuilderForm
            form={form}
            departments={departments || []}
            onSave={handleSaveCourse}
            departmentsLoading={departmentsLoading}
            isSaving={isSaving}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
