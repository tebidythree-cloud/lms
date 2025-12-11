
import Link from 'next/link';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { mockCourses } from '@/lib/mock-data';

export default function CoursesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>الدورات التدريبية</CardTitle>
                <CardDescription>
                    إدارة الدورات التدريبية المتاحة في المنصة.
                </CardDescription>
            </div>
            <Button asChild size="sm" className="gap-1">
              <Link href="#">
                <PlusCircle className="h-4 w-4" />
                إضافة دورة جديدة
              </Link>
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">صورة الدورة</span>
              </TableHead>
              <TableHead>العنوان</TableHead>
              <TableHead>الفئة</TableHead>
              <TableHead className="hidden md:table-cell">
                الحالة
              </TableHead>
              <TableHead>
                <span className="sr-only">الإجراءات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockCourses.map((course) => (
                <TableRow key={course.id}>
                    <TableCell className="hidden sm:table-cell">
                        <Image
                        alt={course.title}
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={course.imageUrl}
                        width="64"
                        data-ai-hint={course.imageHint}
                        />
                    </TableCell>
                    <TableCell className="font-medium">{course.title}</TableCell>
                    <TableCell>
                        <Badge variant="outline">{course.category}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                        {course.progress === 100 ? 'مكتمل' : (course.progress > 0 ? 'قيد التنفيذ' : 'لم يبدأ')}
                    </TableCell>
                    <TableCell>
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">فتح القائمة</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                            <DropdownMenuItem>تعديل</DropdownMenuItem>
                            <DropdownMenuItem>عرض</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                                حذف
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
