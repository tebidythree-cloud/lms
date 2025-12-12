'use client';

import { Button } from '@/components/ui/button';
import { Eye, Settings, Users } from 'lucide-react';
import Link from 'next/link';

interface CourseStudioHeaderProps {
  courseTitle: string;
  onOpenSettings: () => void;
}

export function CourseStudioHeader({
  courseTitle,
  onOpenSettings,
}: CourseStudioHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex-1 text-right">
        <h1 className="text-xl font-bold tracking-tight">{courseTitle}</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href="#">
            <Users className="ml-2 h-4 w-4" />
            المسجلون
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="#">
            <Eye className="ml-2 h-4 w-4" />
            معاينة
          </Link>
        </Button>
        <Button variant="default" size="sm" onClick={onOpenSettings}>
          <Settings className="ml-2 h-4 w-4" />
          الإعدادات
        </Button>
      </div>
    </header>
  );
}

    