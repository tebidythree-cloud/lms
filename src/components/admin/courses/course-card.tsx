'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Course } from '@/lib/types';
import { Users, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';

type CourseCardProps = {
  course: Course;
};

const statusVariant: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  draft: 'secondary',
  published: 'default',
};

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Card className="rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col bg-card" dir="rtl">
        <Link href={`/courses/${course.id}/edit`} className="block">
            <div className="relative aspect-video">
                <Image
                src={course.imageUrl || 'https://placehold.co/600x400'}
                alt={course.title}
                fill
                className="object-cover"
                data-ai-hint={course.imageHint}
                />
            </div>
        </Link>
      <CardContent className="p-4 flex-grow">
        <div className='flex justify-between items-start'>
            <Badge variant={statusVariant[course.status] || 'secondary'}>
            {course.status === 'draft' ? 'مسودة' : 'منشور'}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <span>{course.enrolledUsers || 0}</span>
                <Users className="h-4 w-4" />
            </div>
        </div>
        <h3 className="mt-2 text-lg font-semibold truncate leading-tight">
          <Link href={`/courses/${course.id}/edit`} className="hover:underline">
            {course.title}
          </Link>
        </h3>
      </CardContent>
      <CardFooter className="p-2 bg-muted/50 border-t justify-end">
        <Button variant="ghost" size="sm" asChild>
            <Link href={`/courses/${course.id}/edit`}>
                 <Edit className="ml-2 h-4 w-4" />
                إدارة
            </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
