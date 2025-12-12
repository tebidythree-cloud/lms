'use client';

import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doc, updateDoc, collection } from 'firebase/firestore';
import { useFirestore, useCollection } from '@/firebase';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { MultiSelect } from '@/components/ui/multi-select';
import { useToast } from '@/hooks/use-toast';
import type { Course, Department } from '@/lib/types';
import { UploadCloud, Loader2 } from 'lucide-react';
import Image from 'next/image';

type CourseSettingsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course;
};

const courseSettingsSchema = z.object({
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  imageHint: z.string().optional(),
  type: z.enum(['online', 'in-person', 'hybrid']),
  assignedTo: z.union([z.literal('all'), z.array(z.string())]),
  features: z.object({
    aiTutor: z.boolean(),
  }),
});

type CourseSettingsFormValues = z.infer<typeof courseSettingsSchema>;

export function CourseSettingsSheet({ open, onOpenChange, course }: CourseSettingsSheetProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { data: departments, loading: departmentsLoading } = useCollection<Department>(
    firestore ? collection(firestore, 'departments') : null
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { isSubmitting, isDirty },
  } = useForm<CourseSettingsFormValues>({
    resolver: zodResolver(courseSettingsSchema),
  });

  const imageUrl = watch('imageUrl');

  useEffect(() => {
    if (course && open) {
      reset({
        description: course.description || '',
        imageUrl: course.imageUrl || '',
        imageHint: course.imageHint || '',
        type: course.type || 'online',
        assignedTo: course.assignedTo || 'all',
        features: {
          aiTutor: course.features?.aiTutor || false,
        },
      });
    }
  }, [course, open, reset]);

  const onSubmit = async (data: CourseSettingsFormValues) => {
    if (!firestore || !course.id) return;

    try {
      const courseRef = doc(firestore, 'courses', course.id);
      
      // Construct the update object carefully
      const updateData: Partial<Course> = {
        description: data.description,
        type: data.type,
        assignedTo: data.assignedTo,
        'features.aiTutor': data.features.aiTutor,
        imageUrl: data.imageUrl,
        imageHint: data.imageHint,
      };

      await updateDoc(courseRef, updateData);

      toast({
        title: 'تم الحفظ بنجاح',
        description: 'تم تحديث إعدادات الدورة.',
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save course settings', error);
      toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: 'لم يتم حفظ التغييرات. الرجاء المحاولة مرة أخرى.',
      });
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // In a real app, you'd upload this to Firebase Storage and get a URL.
        // For now, we'll use a local blob URL for immediate preview.
        const blobUrl = URL.createObjectURL(file);
        setValue('imageUrl', blobUrl, { shouldDirty: true });
      };
      reader.readAsDataURL(file);
    }
  };


  const departmentOptions = departments?.map((dept) => ({ label: dept.name, value: dept.id! })) || [];

  return (
    <Sheet open={open} onOpenChange={onOpenChange} dir="rtl">
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>إعدادات الدورة</SheetTitle>
            <SheetDescription>
              قم بإدارة التفاصيل الأساسية للدورة، التوفر، وميزات الذكاء الاصطناعي.
            </SheetDescription>
          </SheetHeader>
          <Tabs defaultValue="general" className="w-full flex-1 flex flex-col min-h-0">
            <div className="px-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="general">عام</TabsTrigger>
                <TabsTrigger value="availability">التوفر</TabsTrigger>
                <TabsTrigger value="ai">المدرب الذكي</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto">
              <TabsContent value="general" className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label>صورة الدورة المصغرة</Label>
                  <div className="relative aspect-video rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center flex-col gap-2 cursor-pointer hover:bg-muted/50">
                    {imageUrl ? (
                        <Image src={imageUrl} alt="Course Thumbnail" fill className="object-cover rounded-md" />
                    ) : (
                        <>
                            <UploadCloud className="h-8 w-8 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">انقر للرفع أو اسحب وأفلت</p>
                        </>
                    )}
                     <input 
                        type="file" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        accept="image/*"
                        onChange={handleImageUpload}
                     />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">وصف الدورة</Label>
                  <Textarea
                    id="description"
                    placeholder="أضف وصفًا موجزًا وجذابًا للدورة..."
                    rows={5}
                    {...register('description')}
                  />
                </div>
                <div className="space-y-2">
                  <Label>نوع الدورة</Label>
                  <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex gap-4"
                      >
                        <Label className="flex items-center gap-2 cursor-pointer p-3 border rounded-md has-[input:checked]:border-primary">
                          <RadioGroupItem value="online" id="r1" />
                          <span>عبر الإنترنت</span>
                        </Label>
                        <Label className="flex items-center gap-2 cursor-pointer p-3 border rounded-md has-[input:checked]:border-primary">
                          <RadioGroupItem value="in-person" id="r2" />
                          <span>حضوري</span>
                        </Label>
                        <Label className="flex items-center gap-2 cursor-pointer p-3 border rounded-md has-[input:checked]:border-primary">
                          <RadioGroupItem value="hybrid" id="r3" />
                          <span>هجين</span>
                        </Label>
                      </RadioGroup>
                    )}
                  />
                </div>
              </TabsContent>

              <TabsContent value="availability" className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label>تعيين إلى</Label>
                   <Controller
                      name="assignedTo"
                      control={control}
                      render={({ field }) => (
                        <MultiSelect
                          options={departmentOptions}
                          onValueChange={(value) => field.onChange(value.length === 0 ? 'all' : value)}
                          defaultValue={Array.isArray(field.value) ? field.value : []}
                          placeholder="اختر الأقسام..."
                          loading={departmentsLoading}
                        />
                      )}
                    />
                  <p className="text-xs text-muted-foreground">إذا لم تحدد شيئًا، ستكون الدورة متاحة للجميع.</p>
                </div>
              </TabsContent>

              <TabsContent value="ai" className="p-6 space-y-4">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="ai-tutor" className="text-base">تفعيل المدرب الذكي</Label>
                    <p className="text-sm text-muted-foreground">
                      اسمح للمتعلمين بالتفاعل مع مدرب ذكاء اصطناعي.
                    </p>
                  </div>
                  <Controller
                    name="features.aiTutor"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        id="ai-tutor"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>
          <SheetFooter className="p-6 bg-muted/50 border-t !justify-start">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              حفظ التغييرات
            </Button>
            <Button variant="ghost" type="button" onClick={() => onOpenChange(false)}>إلغاء</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
