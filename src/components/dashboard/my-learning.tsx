import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { mockCourses } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';

export function MyLearning() {
  return (
    <Card className="rounded-2xl border shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle>تعلمي الحالي</CardTitle>
            <Button variant="ghost" size="sm" asChild>
                <Link href="#">
                    عرض الكل
                    <ArrowLeft className="mr-2 h-4 w-4" />
                </Link>
            </Button>
        </div>
        <CardDescription>أكمل من حيث توقفت.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {mockCourses.slice(0, 3).map((course) => (
          <Link href="#" key={course.id} className="group grid grid-cols-[80px_1fr] items-start gap-4 transition-colors hover:bg-muted/50 p-2 rounded-lg">
            <div className="relative aspect-video w-[80px] overflow-hidden rounded-md">
              <Image
                src={course.imageUrl}
                alt={`Thumbnail for ${course.title}`}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                data-ai-hint={course.imageHint}
              />
            </div>
            <div className="flex flex-col justify-between h-full">
              <div>
                <p className="text-sm font-medium leading-none">{course.title}</p>
                <p className="text-xs text-muted-foreground">{course.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={course.progress} className="h-2" />
                <span className="text-xs font-semibold text-muted-foreground">{course.progress}%</span>
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
