'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CourseUnit } from '@/lib/types';

interface UnitEditorSheetProps {
  unit: CourseUnit | null;
  onOpenChange: (open: boolean) => void;
  onSave: (unit: CourseUnit) => void;
}

export function UnitEditorSheet({ unit, onOpenChange, onSave }: UnitEditorSheetProps) {
  const { register, handleSubmit, reset, watch } = useForm<CourseUnit>();

  useEffect(() => {
    if (unit) {
      reset(unit);
    }
  }, [unit, reset]);

  const onSubmit = (data: CourseUnit) => {
    onSave(data);
  };
  
  const unitType = watch('type');

  return (
    <Sheet open={!!unit} onOpenChange={onOpenChange} dir="rtl">
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4 border-b">
          <SheetTitle>تحرير الوحدة</SheetTitle>
          <SheetDescription>
            قم بتحديث محتوى وتفاصيل هذه الوحدة.
          </SheetDescription>
        </SheetHeader>
        
        {unit && (
          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">عنوان الوحدة</Label>
                <Input id="title" {...register('title', { required: true })} />
              </div>

              {unitType === 'video' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="url">رابط الفيديو (YouTube, Vimeo)</Label>
                    <Input id="url" {...register('url')} placeholder="https://youtube.com/watch?v=..." />
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="duration">المدة (بالدقائق)</Label>
                    <Input id="duration" type="number" {...register('duration', { valueAsNumber: true })} />
                  </div>
                </>
              )}

              {unitType === 'article' && (
                <div className="space-y-2">
                  <Label htmlFor="content">المحتوى النصي</Label>
                  <Textarea id="content" {...register('content')} rows={15} placeholder="اكتب محتوى المقال هنا..." />
                </div>
              )}

              {unitType === 'in-person' && (
                 <>
                  <div className="space-y-2">
                    <Label htmlFor="location">الموقع</Label>
                    <Input id="location" {...register('location')} placeholder="مثال: قاعة الاجتماعات الرئيسية، فرع جدة" />
                  </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="startTime">تاريخ البدء</Label>
                       <Input id="startTime" type="datetime-local" {...register('startTime')} />
                     </div>
                     <div className="space-y-2">
                       <Label htmlFor="endTime">تاريخ الانتهاء</Label>
                       <Input id="endTime" type="datetime-local" {...register('endTime')} />
                     </div>
                   </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="instructor">اسم المدرب</Label>
                            <Input id="instructor" {...register('instructor')} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="capacity">السعة</Label>
                            <Input id="capacity" type="number" {...register('capacity', { valueAsNumber: true })} />
                        </div>
                    </div>
                </>
              )}

            </div>
            <SheetFooter className="p-6 bg-muted/50 border-t !justify-start">
              <Button type="submit">حفظ التغييرات</Button>
              <Button variant="ghost" type="button" onClick={() => onOpenChange(false)}>إلغاء</Button>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
