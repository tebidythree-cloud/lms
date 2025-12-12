'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { CourseUnitType } from '@/lib/types';
import { Video, FileText, MapPin, HelpCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface UnitTypePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: CourseUnitType) => void;
}

const unitTypes = [
  {
    type: 'video' as CourseUnitType,
    title: 'فيديو / وسائط متعددة',
    description: 'رفع فيديو MP4 أو تضمين من يوتيوب.',
    icon: Video,
    color: 'text-red-500',
    bgColor: 'bg-red-50',
  },
  {
    type: 'article' as CourseUnitType,
    title: 'نص / مقال',
    description: 'إنشاء محتوى مقروء باستخدام محرر نصي.',
    icon: FileText,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
  },
  {
    type: 'in-person' as CourseUnitType,
    title: 'جلسة حضورية',
    description: 'جدولة ورشة عمل أو تدريب مباشر.',
    icon: MapPin,
    color: 'text-green-500',
    bgColor: 'bg-green-50',
  },
  {
    type: 'quiz' as CourseUnitType,
    title: 'اختبار قصير',
    description: 'تقييم فهم المتعلمين (قريباً).',
    icon: HelpCircle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-50',
    disabled: true,
  },
];

export function UnitTypePicker({ open, onOpenChange, onSelect }: UnitTypePickerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="sm:max-w-2xl">
        <DialogHeader className="text-right">
          <DialogTitle>اختر نوع الوحدة</DialogTitle>
          <DialogDescription>
            حدد نوع المحتوى الذي تريد إضافته إلى هذا القسم.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          {unitTypes.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.type}
                onClick={() => !item.disabled && onSelect(item.type)}
                className={`cursor-pointer hover:border-primary transition-all ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <CardHeader className="flex flex-row items-start gap-4">
                  <div className={`p-3 rounded-lg ${item.bgColor}`}>
                    <Icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                  <div>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
