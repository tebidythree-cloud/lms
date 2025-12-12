'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaySquare, FileText, MapPin, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { CourseUnit } from '@/lib/types';

type UnitType = CourseUnit['type'];

interface AddUnitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddUnit: (unit: Omit<CourseUnit, 'id'>) => void;
}

function UnitTypeSelector({ onSelect }: { onSelect: (type: UnitType) => void }) {
  const types: { type: UnitType; title: string; icon: React.ElementType }[] = [
    { type: 'video', title: 'فيديو / وسائط متعددة', icon: PlaySquare },
    { type: 'article', title: 'مقالة نصية', icon: FileText },
    { type: 'in-person', title: 'جلسة حضورية', icon: MapPin },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" dir="rtl">
      {types.map(({ type, title, icon: Icon }) => (
        <Card
          key={type}
          onClick={() => onSelect(type)}
          className="cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
        >
          <CardHeader className="flex flex-col items-center justify-center text-center p-6">
            <Icon className="h-10 w-10 mb-2 text-primary" />
            <CardTitle className="text-base">{title}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

function VideoForm({ onSave }: { onSave: (data: any) => void }) {
  const { register, handleSubmit } = useForm();
  return (
    <form dir="rtl" onSubmit={handleSubmit(onSave)} className="space-y-4 text-right">
      <div className="space-y-1">
        <Label htmlFor="title">عنوان الفيديو</Label>
        <Input id="title" {...register('title', { required: true })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="url">رابط الفيديو (YouTube, Vimeo, etc.)</Label>
        <Input id="url" {...register('url', { required: true })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="duration">المدة (بالدقائق)</Label>
        <Input id="duration" type="number" {...register('duration', { valueAsNumber: true })} />
      </div>
      <DialogFooter className="!justify-start pt-4 flex-row-reverse">
        <Button type="submit">إضافة وحدة الفيديو</Button>
      </DialogFooter>
    </form>
  );
}

function ArticleForm({ onSave }: { onSave: (data: any) => void }) {
    const { register, handleSubmit } = useForm();
    return (
      <form dir="rtl" onSubmit={handleSubmit(onSave)} className="space-y-4 text-right">
        <div className="space-y-1">
          <Label htmlFor="title">عنوان المقالة</Label>
          <Input id="title" {...register('title', { required: true })} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="content">المحتوى</Label>
          <Textarea id="content" rows={10} {...register('content')} />
        </div>
        <DialogFooter className="!justify-start pt-4 flex-row-reverse">
          <Button type="submit">إضافة المقالة</Button>
        </DialogFooter>
      </form>
    );
  }

function InPersonForm({ onSave }: { onSave: (data: any) => void }) {
  const { register, handleSubmit, setValue, watch } = useForm();
  const startTime = watch('startTime');

  React.useEffect(() => {
    register('startTime');
  }, [register]);

  return (
    <form dir="rtl" onSubmit={handleSubmit(onSave)} className="space-y-4 text-right">
      <div className="space-y-1">
        <Label htmlFor="title">عنوان الجلسة</Label>
        <Input id="title" {...register('title', { required: true })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="location">الموقع</Label>
        <Input id="location" placeholder="مثال: الرياض - القاعة الرئيسية" {...register('location')} />
      </div>
       <div className="space-y-1">
        <Label>تاريخ ووقت البدء</Label>
        <Popover>
            <PopoverTrigger asChild>
                <Button
                variant={"outline"}
                className={cn(
                    "w-full justify-end text-right font-normal",
                    !startTime && "text-muted-foreground"
                )}
                >
                {startTime ? format(startTime, "PPP") : <span>اختر تاريخاً</span>}
                <CalendarIcon className="mr-auto h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={startTime}
                    onSelect={(date) => setValue('startTime', date)}
                    initialFocus
                />
            </PopoverContent>
        </Popover>
      </div>
       <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
                <Label htmlFor="instructor">المحاضر (اختياري)</Label>
                <Input id="instructor" {...register('instructor')} />
            </div>
            <div className="space-y-1">
                <Label htmlFor="capacity">السعة (اختياري)</Label>
                <Input id="capacity" type="number" {...register('capacity', { valueAsNumber: true })} />
            </div>
       </div>
      <DialogFooter className="!justify-start pt-4 flex-row-reverse">
        <Button type="submit">إضافة جلسة حضورية</Button>
      </DialogFooter>
    </form>
  );
}

export function AddUnitDialog({ open, onOpenChange, onAddUnit }: AddUnitDialogProps) {
  const [selectedType, setSelectedType] = useState<UnitType | null>(null);

  const handleSave = (data: any) => {
    if (!selectedType) return;
    onAddUnit({ type: selectedType, ...data });
    handleClose();
  };
  
  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => setSelectedType(null), 200); // Delay reset for animation
  }

  const renderForm = () => {
    switch (selectedType) {
      case 'video':
        return <VideoForm onSave={handleSave} />;
      case 'article':
        return <ArticleForm onSave={handleSave} />;
      case 'in-person':
        return <InPersonForm onSave={handleSave} />;
      default:
        return <UnitTypeSelector onSelect={setSelectedType} />;
    }
  };
  
  const title = {
    video: 'إضافة وحدة فيديو',
    article: 'إضافة مقالة نصية',
    'in-person': 'إضافة جلسة حضورية',
  }[selectedType!] || 'إضافة وحدة جديدة';


  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl" dir="rtl">
        <DialogHeader className="text-right">
            {selectedType && (
                 <Button variant="ghost" size="sm" onClick={() => setSelectedType(null)} className="absolute right-4 top-4 !p-0 h-auto">
                    <ArrowRight className="ml-2 h-4 w-4" />
                    العودة
                 </Button>
            )}
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {selectedType ? 'أكمل التفاصيل أدناه.' : 'اختر نوع المحتوى الذي ترغب في إضافته.'}
          </DialogDescription>
        </DialogHeader>
        {renderForm()}
      </DialogContent>
    </Dialog>
  );
}
