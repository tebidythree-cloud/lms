'use client';

import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Loader2, Save, Image as ImageIcon } from 'lucide-react';
import type { Course, Department, CourseSection } from '@/lib/types';
import { MultiSelect } from '@/components/ui/multi-select';
import React from 'react';
import Image from 'next/image';
import { CurriculumBuilder } from './curriculum-builder';

const courseUnitSchema = z.object({
    id: z.string(),
    title: z.string(),
    type: z.enum(['video', 'article', 'in-person']),
    duration: z.number().optional(),
    url: z.string().optional(),
    content: z.string().optional(),
    location: z.string().optional(),
    instructor: z.string().optional(),
    startTime: z.date().optional(),
    endTime: z.date().optional(),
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
  assignedTo: z.union([z.literal('all'), z.array(z.string()).min(1, 'الرجاء تحديد قسم واحد على الأقل.')]),
  features: z.object({
    aiTutor: z.boolean(),
    certificate: z.enum(['none', 'standard', 'gold']),
  }),
  imageUrl: z.string().optional(),
  imageHint: z.string().optional(),
  curriculum: z.array(courseSectionSchema).optional(),
});

type CourseFormValues = z.infer<typeof formSchema>;

type CourseBuilderFormProps = {
  initialData?: Course;
  departments: Department[];
  departmentsLoading: boolean;
  onSave: (data: Omit<Course, 'id' | 'enrolledUsers'>) => Promise<void>;
};

export function CourseBuilderForm({
  initialData,
  departments,
  departmentsLoading,
  onSave,
}: CourseBuilderFormProps) {
  const [isSaving, setIsSaving] = React.useState(false);
  
  const defaultValues: CourseFormValues = {
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || '',
    type: initialData?.type || 'online',
    status: initialData?.status || 'draft',
    assignedTo: initialData?.assignedTo || 'all',
    features: {
      aiTutor: initialData?.features?.aiTutor || false,
      certificate: initialData?.features?.certificate || 'none',
    },
    imageUrl: initialData?.imageUrl || '',
    imageHint: initialData?.imageHint || '',
    curriculum: initialData?.curriculum || [],
  };

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const assignmentType = useWatch({
    control: form.control,
    name: 'assignedTo',
  });

  const imageUrl = useWatch({
    control: form.control,
    name: 'imageUrl',
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('imageUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (values: CourseFormValues) => {
    setIsSaving(true);
    try {
      // This is to satisfy the type. enrolledUsers is not part of the form.
      const courseData = { ...values, enrolledUsers: initialData?.enrolledUsers || 0 };
      await onSave(courseData);
    } finally {
      setIsSaving(false);
    }
  };
  
  const departmentOptions = departments.map(d => ({ value: d.id!, label: d.name }));

  return (
    <Form {...form}>
      <form dir="rtl" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="flex items-center justify-between sticky top-16 bg-background/95 backdrop-blur-sm z-10 py-4 -my-4">
          <div className="text-right">
            <h2 className="text-3xl font-bold tracking-tight">{initialData ? 'تعديل الدورة' : 'إنشاء دورة جديدة'}</h2>
            <p className="text-muted-foreground">
              {initialData ? `تعديل تفاصيل دورة "${initialData.title}"` : 'املأ النموذج لإنشاء دورة تدريبية جديدة.'}
            </p>
          </div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
            {initialData ? 'حفظ التغييرات' : 'حفظ ونشر'}
          </Button>
        </div>

        <Tabs defaultValue="info" className="w-full">
          <TabsList dir="rtl" className="grid w-full grid-cols-4">
            <TabsTrigger value="info">1. المعلومات الأساسية</TabsTrigger>
            <TabsTrigger value="curriculum">2. المنهج الدراسي</TabsTrigger>
            <TabsTrigger value="availability">3. الإتاحة والنشر</TabsTrigger>
            <TabsTrigger value="completion">4. الإكمال والذكاء الاصطناعي</TabsTrigger>
          </TabsList>

          {/* TAB 1: BASIC INFO */}
          <TabsContent value="info">
            <Card>
              <CardHeader className="text-right">
                <CardTitle>المعلومات الأساسية</CardTitle>
                <CardDescription>
                  أدخل التفاصيل الرئيسية للدورة التدريبية الخاصة بك.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 text-right">
                 <div className="flex items-center gap-6">
                    <div className="w-48 h-32 flex-shrink-0 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
                       {imageUrl ? (
                           <Image src={imageUrl} alt="معاينة الصورة المصغرة" layout="fill" objectFit="cover" />
                       ) : (
                           <ImageIcon className="w-12 h-12 text-muted-foreground" />
                       )}
                    </div>
                    <div className="flex-grow space-y-2">
                        <Label>صورة الدورة المصغرة</Label>
                        <Input type="file" accept="image/*" onChange={handleImageChange} />
                        <p className="text-xs text-muted-foreground">اختر صورة لتمثيل دورتك التدريبية.</p>
                    </div>
                </div>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>عنوان الدورة</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: مقدمة في الذكاء الاصطناعي" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>فئة الدورة</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: التكنولوجيا" {...field} />
                      </FormControl>
                       <FormDescription>سيساعد هذا في تنظيم الدورات.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>وصف الدورة</FormLabel>
                      <FormControl>
                        <Textarea rows={5} placeholder="صف ما سيتعلمه المستخدمون في هذه الدورة." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نوع الدورة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر نوع الدورة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="online">عبر الإنترنت (ذاتية)</SelectItem>
                          <SelectItem value="in-person">حضوري (فصل دراسي)</SelectItem>
                          <SelectItem value="hybrid">هجين</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* TAB 2: CURRICULUM */}
          <TabsContent value="curriculum">
            <CurriculumBuilder control={form.control} />
          </TabsContent>

          {/* TAB 3: AVAILABILITY */}
          <TabsContent value="availability">
            <Card>
              <CardHeader className="text-right">
                <CardTitle>الإتاحة وقواعد النشر</CardTitle>
                <CardDescription>
                  تحكم فيمن يمكنه رؤية هذه الدورة وحالتها.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 text-right">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">حالة النشر</FormLabel>
                        <FormDescription>
                          {field.value === 'published' ? 'الدورة منشورة ومرئية للمتعلمين المؤهلين.' : 'الدورة حاليًا مسودة وغير مرئية لأحد.'}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value === 'published'}
                          onCheckedChange={(checked) => field.onChange(checked ? 'published' : 'draft')}
                          dir='ltr'
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Controller
                    control={form.control}
                    name="assignedTo"
                    render={({ field }) => (
                        <RadioGroup
                        dir='rtl'
                        defaultValue={Array.isArray(field.value) ? 'specific' : 'all'}
                        onValueChange={(value) => {
                            if (value === 'all') {
                            field.onChange('all');
                            } else {
                            // If switching to specific, initialize with empty array if it was 'all'
                            field.onChange([]);
                            }
                        }}
                        className="space-y-4"
                        >
                        <Label className="text-base">من يمكنه التسجيل في هذه الدورة؟</Label>
                        <div className="space-y-2">
                            <div className="flex items-center space-x-2 space-x-reverse">
                                <RadioGroupItem value="all" id="r1" />
                                <Label htmlFor="r1" className="flex-1">جميع المتعلمين</Label>
                            </div>
                            <div className="flex items-center space-x-2 space-x-reverse">
                                <RadioGroupItem value="specific" id="r2" />
                                <Label htmlFor="r2" className="flex-1">أقسام محددة</Label>
                            </div>
                        </div>

                         { (Array.isArray(assignmentType) || (typeof assignmentType === 'string' && assignmentType !== 'all')) && (
                            <div className="pr-6 pt-2">
                                <MultiSelect
                                    options={departmentOptions}
                                    onValueChange={(value) => field.onChange(value)}
                                    defaultValue={Array.isArray(field.value) ? field.value : []}
                                    placeholder="اختر الأقسام..."
                                    loading={departmentsLoading}
                                    variant="secondary"
                                />
                                 {form.formState.errors.assignedTo && <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.assignedTo.message}</p>}
                            </div>
                        )}
                        </RadioGroup>
                    )}
                 />

              </CardContent>
            </Card>
          </TabsContent>
          
          {/* TAB 4: COMPLETION & AI */}
          <TabsContent value="completion">
             <Card>
              <CardHeader className="text-right">
                <CardTitle>الإكمال والميزات الذكية</CardTitle>
                <CardDescription>
                  قم بتكوين ما يحدث بعد إكمال الدورة وميزات الذكاء الاصطناعي.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 text-right">
                 <FormField
                  control={form.control}
                  name="features.certificate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شهادة الإكمال</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} dir='rtl'>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر قالب شهادة" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">بدون شهادة</SelectItem>
                          <SelectItem value="standard">القالب القياسي</SelectItem>
                          <SelectItem value="gold">القالب الذهبي</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        اختر قالب الشهادة الذي سيتم منحه عند إكمال الدورة.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="features.aiTutor"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">تفعيل المدرب الذكي</FormLabel>
                        <FormDescription>
                          إذا تم تفعيله، سيقوم بوت ذكاء اصطناعي بالإجابة على أسئلة الطلاب بناءً على محتوى هذه الدورة.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          dir='ltr'
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}
