'use client';

import React, { useState, useEffect } from 'react';
import type { Course, Department } from '@/lib/types';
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
import { UploadCloud } from 'lucide-react';
import Image from 'next/image';
import { useCollection, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import { produce } from 'immer';

type CourseSettingsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course;
  onCourseChange: (course: Course) => void; 
};

export function CourseSettingsSheet({ open, onOpenChange, course, onCourseChange }: CourseSettingsSheetProps) {
  const firestore = useFirestore();
  const { data: departments, loading: departmentsLoading } = useCollection<Department>(
    firestore ? collection(firestore, 'departments') : null
  );
  
  // Internal state for the sheet, initialized from props
  const [internalCourse, setInternalCourse] = useState<Course>(course);

  // When the sheet is opened, sync internal state with the course prop.
  useEffect(() => {
    if (open) {
      setInternalCourse(course);
    }
  }, [open, course]);
  
  // When the sheet is about to close, pass the final internal state up.
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      // Only call the parent's onCourseChange if there are actual changes.
      if (JSON.stringify(internalCourse) !== JSON.stringify(course)) {
        onCourseChange(internalCourse);
      }
    }
    onOpenChange(isOpen);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const blobUrl = URL.createObjectURL(file);
      handleChange('imageUrl', blobUrl);
    }
  };

  const handleChange = (field: keyof Course | `features.${string}`, value: any) => {
    setInternalCourse(prev => produce(prev, draft => {
        if (typeof field === 'string' && field.startsWith('features.')) {
            const featureKey = field.split('.')[1] as keyof Course['features'];
            if (!draft.features) {
                draft.features = { aiTutor: false, certificate: 'none' }; // Initialize if not present
            }
            (draft.features[featureKey] as any) = value;
        } else {
            (draft[field as keyof Course] as any) = value;
        }
    }));
  };


  const departmentOptions = departments?.map((dept) => ({ label: dept.name, value: dept.id! })) || [];

  return (
    <Sheet open={open} onOpenChange={handleOpenChange} dir="rtl">
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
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
                    {internalCourse.imageUrl ? (
                        <Image src={internalCourse.imageUrl} alt="Course Thumbnail" fill className="object-cover rounded-md" />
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
                        value={internalCourse.description || ''}
                        onChange={(e) => handleChange('description', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                  <Label>نوع الدورة</Label>
                  <RadioGroup
                    value={internalCourse.type || 'online'}
                    onValueChange={(value) => handleChange('type', value as Course['type'])}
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
                </div>
              </TabsContent>

              <TabsContent value="availability" className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label>تعيين إلى</Label>
                   <MultiSelect
                      options={departmentOptions}
                      onValueChange={(value) => {
                        const newAssignedTo = value.length === 0 ? 'all' : value;
                        handleChange('assignedTo', newAssignedTo);
                      }}
                      defaultValue={Array.isArray(internalCourse.assignedTo) ? internalCourse.assignedTo : []}
                      placeholder="اختر الأقسام..."
                      loading={departmentsLoading}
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
                  <Switch
                    id="ai-tutor"
                    checked={internalCourse.features?.aiTutor || false}
                    onCheckedChange={(checked) => handleChange('features.aiTutor', checked)}
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>
          <SheetFooter className="p-6 bg-muted/50 border-t !justify-start">
             <Button type="button" onClick={() => handleOpenChange(false)}>إغلاق</Button>
          </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
