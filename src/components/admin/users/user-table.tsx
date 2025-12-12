
'use client';

import * as React from 'react';
import { MoreHorizontal, Edit, UserX } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User, Department } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';

type UsersTableProps = {
    users: User[];
    departments: Department[];
    onEditUser: (user: User) => void;
    loading?: boolean;
};

const statusStyles: { [key in User['status']]: string } = {
    active: 'bg-green-500',
    inactive: 'bg-gray-400',
};

const roleLabels: { [key in User['role']]: string } = {
    admin: 'مسؤول',
    learner: 'متعلم',
};


function UserProfilePreview({ user, departmentName }: { user: User, departmentName: string }) {
    return (
        <div className="flex flex-col items-center p-8 space-y-4 text-right">
            <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatarUrl} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="text-center">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{user.jobTitle}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="w-full pt-4">
                <div className="flex justify-between py-2 border-b">
                    <span className="font-semibold">{departmentName}</span>
                    <span className="text-muted-foreground">القسم</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                     <span className="font-semibold">{roleLabels[user.role]}</span>
                    <span className="text-muted-foreground">الدور</span>
                </div>
                 <div className="flex justify-between py-2 border-b">
                     <span className="font-semibold">{user.points.toLocaleString()}</span>
                    <span className="text-muted-foreground">النقاط</span>
                </div>
                <div className="flex justify-between py-2">
                    <div className="flex items-center gap-2">
                         <span>{user.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                         <span className={`h-2 w-2 rounded-full ${statusStyles[user.status]}`} />
                    </div>
                     <span className="text-muted-foreground">الحالة</span>
                </div>
            </div>
        </div>
    )
}

function UsersTableSkeleton() {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="text-right">المستخدم</TableHead>
                    <TableHead className="text-right">المسمى الوظيفي</TableHead>
                    <TableHead className="hidden md:table-cell text-right">الدور</TableHead>
                    <TableHead className="hidden md:table-cell text-center">الحالة</TableHead>
                    <TableHead>
                        <span className="sr-only">الإجراءات</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell>
                             <div className="flex items-center gap-3 justify-end">
                                <div className="space-y-2 text-right">
                                    <Skeleton className="h-4 w-[100px]" />
                                    <Skeleton className="h-3 w-[150px]" />
                                </div>
                                <Skeleton className="h-9 w-9 rounded-full" />
                            </div>
                        </TableCell>
                        <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                        <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[50px]" /></TableCell>
                        <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-[40px] mx-auto" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}


export function UsersTable({ users, departments, onEditUser, loading }: UsersTableProps) {
  const getDepartmentName = (departmentId: string) => {
    return departments.find((d) => d.id === departmentId)?.name || 'غير معروف';
  };
  
  if (loading) {
    return (
        <Card dir="rtl">
            <CardHeader className="text-right">
                <CardTitle>قائمة المتعلمين</CardTitle>
                <CardDescription>عرض وإدارة جميع المتعلمين في النظام.</CardDescription>
            </CardHeader>
            <CardContent>
                <UsersTableSkeleton />
            </CardContent>
        </Card>
    )
  }

  return (
    <Card dir="rtl">
        <CardHeader className="text-right">
            <CardTitle>قائمة المتعلمين</CardTitle>
            <CardDescription>عرض وإدارة جميع المتعلمين في النظام.</CardDescription>
        </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المستخدم</TableHead>
              <TableHead className="text-right">معلومات الوظيفة</TableHead>
              <TableHead className="hidden md:table-cell text-right">الدور</TableHead>
              <TableHead className="hidden md:table-cell text-center">الحالة</TableHead>
              <TableHead>
                <span className="sr-only">الإجراءات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
                <Sheet key={user.id}>
                    <TableRow className="cursor-pointer">
                        <TableCell className="font-medium">
                            <SheetTrigger asChild>
                                <div className="flex items-center gap-3 justify-end">
                                    <div className="grid gap-0.5 text-right">
                                        <span className="font-medium">{user.name}</span>
                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                    </div>
                                    <Avatar className="h-9 w-9">
                                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </div>
                            </SheetTrigger>
                        </TableCell>
                         <TableCell className='text-right'>
                            <div className="font-medium">{user.jobTitle}</div>
                            <Badge variant="outline">{getDepartmentName(user.departmentId)}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-right">
                            {roleLabels[user.role]}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                            <div className="flex items-center justify-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${statusStyles[user.status]}`} />
                                <span>{user.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                            </div>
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
                                <DropdownMenuItem onSelect={() => onEditUser(user)} className="justify-end">
                                    <Edit className="ml-2 h-4 w-4" />
                                    <span>تعديل</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive justify-end">
                                    <UserX className="ml-2 h-4 w-4" />
                                    <span>إلغاء التنشيط</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                     <SheetContent>
                        <SheetHeader className="text-right">
                            <SheetTitle>ملف المتعلم</SheetTitle>
                            <SheetDescription>
                                عرض تفصيلي لبيانات المتعلم ونشاطه.
                            </SheetDescription>
                        </SheetHeader>
                        <UserProfilePreview user={user} departmentName={getDepartmentName(user.departmentId)} />
                    </SheetContent>
                </Sheet>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
