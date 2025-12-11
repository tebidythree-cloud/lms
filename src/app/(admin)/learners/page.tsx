
'use client';

import * as React from 'react';
import { PlusCircle, Users, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { mockUsers as initialUsers, mockDepartments } from '@/lib/mock-data';
import { UsersTable } from '@/components/admin/users/user-table';
import { AddUserDialog } from '@/components/admin/users/add-user-dialog';
import { Input } from '@/components/ui/input';
import type { User } from '@/lib/types';

function DepartmentCard({ department }: { department: any }) {
    return (
        <Card>
            <CardHeader className="text-right">
                <CardTitle>{department.name}</CardTitle>
                <CardDescription>{department.employeeCount} موظف</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2 text-right">
                    <label htmlFor={`budget-${department.id}`} className="text-sm font-medium text-muted-foreground">
                        ميزانية التدريب (SAR)
                    </label>
                    <Input
                        id={`budget-${department.id}`}
                        type="number"
                        defaultValue={department.trainingBudget}
                        className="font-semibold text-right"
                    />
                </div>
            </CardContent>
        </Card>
    );
}


export default function LearnersPage() {
  const [users, setUsers] = React.useState<User[]>(initialUsers);
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);

  const handleAddUser = (newUser: Omit<User, 'id' | 'avatarUrl' | 'points' | 'status'>) => {
    const userWithDefaults: User = {
        ...newUser,
        id: (users.length + 1).toString(),
        avatarUrl: `https://i.pravatar.cc/150?u=${Math.random()}`,
        points: 0,
        status: 'active',
    };
    setUsers(prevUsers => [userWithDefaults, ...prevUsers]);
  };


  return (
    <Tabs defaultValue="learners" dir="rtl" className="space-y-4">
      <div className="flex items-center justify-between">
         <AddUserDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen} onAddUser={handleAddUser}>
            <Button onClick={() => setIsAddUserOpen(true)}>
                <PlusCircle className="me-2 h-4 w-4" />
                إضافة متعلم جديد
            </Button>
        </AddUserDialog>
        <TabsList>
          <TabsTrigger value="learners">المتعلمون</TabsTrigger>
          <TabsTrigger value="departments">الأقسام</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="learners" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 text-right">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                إجمالي المتعلمين
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground">
                +10.5% عن الشهر الماضي
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                الأقسام النشطة
              </CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockDepartments.length}</div>
               <p className="text-xs text-muted-foreground">
                إجمالي الميزانية: 250,000 SAR
              </p>
            </CardContent>
          </Card>
        </div>
        <UsersTable users={users} departments={mockDepartments} />
      </TabsContent>

      <TabsContent value="departments" className="space-y-4">
        <Card>
          <CardHeader className="text-right">
            <CardTitle>إدارة الأقسام</CardTitle>
            <CardDescription>
              عرض وتعديل ميزانيات التدريب لكل قسم.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mockDepartments.map((dept) => (
                <DepartmentCard key={dept.id} department={dept} />
            ))}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
