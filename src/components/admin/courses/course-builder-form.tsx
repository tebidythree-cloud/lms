'use client';

import { useForm, Controller, useWatch, UseFormReturn } from 'react-hook-form';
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
import type { Course, Department } from '@/lib/types';
import { MultiSelect } from '@/components/ui/multi-select';
import React from 'react';
import Image from 'next/image';

type CourseFormValues = Omit<Course, 'id' | 'enrolledUsers' | 'curriculum'>;

type CourseBuilderFormProps = {
  form: UseFormReturn<any>;
  departments: Department[];
  departmentsLoading: boolean;
  onSave: (values: any) => Promise<void>;
  isSaving: boolean;
};

export function CourseBuilderForm({
  form,
  departments,
  departmentsLoading,
  onSave,
  isSaving,
}: CourseBuilderFormProps) {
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
        form.setValue('imageUrl', reader.result as string, {
          shouldDirty: true,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = form.handleSubmit(onSave);

  const departmentOptions = departments.map((d) => ({
    value: d.id!,
    label: d.name,
  }));

  return (
    <Form {...form}>
      <form
        dir="rtl"
        onSubmit={handleSubmit}
        className="flex h-full flex-col"
      >
        {/* Header inside the sheet */}
        <div className="flex shrink-0 items-center justify-between border-b p-4 sm:p-6">
          <div className="text-right">
            <h2 className="text-2xl font-bold tracking-tight">إعدادات الدورة</h2>
            <p className="text-muted-foreground">
              إدارة جميع تفاصيل الدورة من هنا.
            </p>
          </div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="ml-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="ml-2 h-4 w-4" />
            )}
            حفظ
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="info" className="w-full">
            <TabsList dir="rtl" className="grid w-full grid-cols-3 p-2 h-auto sticky top-0 bg-background z-10">
              <TabsTrigger value="info">المعلومات الأساسية</TabsTrigger>
              <TabsTrigger value="availability">الإتاحة والنشر</TabsTrigger>
              <TabsTrigger value="completion">الإكمال والذكاء الاصطناعي</TabsTrigger>
            </TabsList>

            {/* TAB 1: BASIC INFO */}
            <TabsContent value="info" className="p-4 sm:p-6">
              <Card>
                <CardHeader className="text-right">
                  <CardTitle>المعلومات الأساسية</CardTitle>
                  <CardDescription>
                    التفاصيل الرئيسية التي تُعرّف دورتك التدريبية.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-right">
                  <div className="flex items-start gap-6">
                    <div className="w-48 h-32 flex-shrink-0 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt="معاينة الصورة المصغرة"
                          layout="fill"
                          objectFit="cover"
                        />
                      ) : (
                        <ImageIcon className="w-12 h-12 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-grow space-y-2">
                      <Label>صورة الدورة المصغرة</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <p className="text-xs text-muted-foreground">
                        اختر صورة لتمثيل دورتك التدريبية.
                      </p>
                    </div>
                  </div>
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>عنوان الدورة</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="مثال: مقدمة في الذكاء الاصطناعي"
                            {...field}
                          />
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
                        <FormDescription>
                          سيساعد هذا في تنظيم الدورات.
                        </FormDescription>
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
                          <Textarea
                            rows={5}
                            placeholder="صف ما سيتعلمه المستخدمون في هذه الدورة."
                            {...field}
                          />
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
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          dir="rtl"
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر نوع الدورة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="online">
                              عبر الإنترنت (ذاتية)
                            </SelectItem>
                            <SelectItem value="in-person">
                              حضوري (فصل دراسي)
                            </SelectItem>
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

            {/* TAB 2: AVAILABILITY */}
            <TabsContent value="availability" className="p-4 sm:p-6">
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
                            {field.value === 'published'
                              ? 'الدورة منشورة ومرئية للمتعلمين المؤهلين.'
                              : 'الدورة حاليًا مسودة وغير مرئية لأحد.'}
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value === 'published'}
                            onCheckedChange={(checked) =>
                              field.onChange(checked ? 'published' : 'draft')
                            }
                            dir="ltr"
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
                        dir="rtl"
                        defaultValue={
                          Array.isArray(field.value) ? 'specific' : 'all'
                        }
                        onValueChange={(value) => {
                          if (value === 'all') {
                            field.onChange('all');
                          } else {
                            field.onChange([]);
                          }
                        }}
                        className="space-y-4 rounded-lg border p-4"
                      >
                        <Label className="text-base">
                          من يمكنه التسجيل في هذه الدورة؟
                        </Label>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="all" id="r1" />
                            <Label htmlFor="r1" className="flex-1">
                              جميع المتعلمين
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <RadioGroupItem value="specific" id="r2" />
                            <Label htmlFor="r2" className="flex-1">
                              أقسام محددة
                            </Label>
                          </div>
                        </div>

                        {(Array.isArray(assignmentType) ||
                          (typeof assignmentType === 'string' &&
                            assignmentType !== 'all')) && (
                          <div className="pr-6 pt-2">
                            <MultiSelect
                              options={departmentOptions}
                              onValueChange={(value) => field.onChange(value)}
                              defaultValue={
                                Array.isArray(field.value) ? field.value : []
                              }
                              placeholder="اختر الأقسام..."
                              loading={departmentsLoading}
                              variant="secondary"
                            />
                            {form.formState.errors.assignedTo && (
                              <p className="mt-2 text-sm font-medium text-destructive">
                                {form.formState.errors.assignedTo.message}
                              </p>
                            )}
                          </div>
                        )}
                      </RadioGroup>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: COMPLETION & AI */}
            <TabsContent value="completion" className="p-4 sm:p-6">
              <Card>
                <CardHeader className="text-right">
                  <CardTitle>الإكمال والميزات الذكية</CardTitle>
                  <CardDescription>
                    قم بتكوين ما يحدث بعد إكمال الدورة وميزات الذكاء
                    الاصطناعي.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-right">
                  <FormField
                    control={form.control}
                    name="features.certificate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>شهادة الإكمال</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          dir="rtl"
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر قالب شهادة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">بدون شهادة</SelectItem>
                            <SelectItem value="standard">
                              القالب القياسي
                            </SelectItem>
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
                          <FormLabel className="text-base">
                            تفعيل المدرب الذكي
                          </FormLabel>
                          <FormDescription>
                            إذا تم تفعيله، سيقوم بوت ذكاء اصطناعي بالإجابة على
                            أسئلة الطلاب بناءً على محتوى هذه الدورة.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            dir="ltr"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </form>
    </Form>
  );
}

    