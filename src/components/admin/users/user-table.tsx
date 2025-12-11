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
import { AddUserDialog } from './add-user-dialog';

type UsersTableProps = {
    users: User[];
    departments: Department[];
};

const statusStyles: { [key: string]: string } = {
    active: 'bg-green-500',
    inactive: 'bg-gray-400',
};

const roleLabels: { [key: string]: string } = {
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

export function UsersTable({ users, departments }: UsersTableProps) {
  const getDepartmentName = (departmentId: string) => {
    return departments.find((d) => d.id === departmentId)?.name || 'غير معروف';
  };
  
  const [editingUser, setEditingUser] = React.useState<User | null>(null);

  return (
    <>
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
              <TableHead className="text-right">القسم</TableHead>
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
                            <Badge variant="outline">{getDepartmentName(user.departmentId)}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-right">
                            {roleLabels[user.role]}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                            <div className="flex items-center justify-center gap-2">
                                <span>{user.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                                <div className={`h-2 w-2 rounded-full ${statusStyles[user.status]}`} />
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
                                <DropdownMenuItem onSelect={() => setEditingUser(user)} className="justify-end">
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
    {editingUser && (
        <AddUserDialog
          user={editingUser}
          open={!!editingUser}
          onOpenChange={(isOpen) => !isOpen && setEditingUser(null)}
        />
      )}
    </>
  );
}
