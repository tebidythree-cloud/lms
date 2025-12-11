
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
import { mockUsers as initialUsers, mockDepartments as initialDepartments } from '@/lib/mock-data';
import { UsersTable } from '@/components/admin/users/user-table';
import { AddUserDialog } from '@/components/admin/users/add-user-dialog';
import { AddDepartmentDialog } from '@/components/admin/departments/add-department-dialog';
import { Input } from '@/components/ui/input';
import type { User, Department } from '@/lib/types';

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
  const [departments, setDepartments] = React.useState<Department[]>(initialDepartments);
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState('learners');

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
  
  const handleAddDepartment = (newDepartment: Omit<Department, 'id' | 'employeeCount'>) => {
    const departmentWithDefaults: Department = {
      ...newDepartment,
      id: `d${departments.length + 1}`,
      employeeCount: 0,
    };
    setDepartments(prev => [departmentWithDefaults, ...prev]);
  };


  return (
    <Tabs defaultValue="learners" dir="rtl" className="space-y-4" value={activeTab} onValueChange={setActiveTab}>
      <div className="flex items-center justify-between">
        <TabsList>
          <TabsTrigger value="learners">المتعلمون</TabsTrigger>
          <TabsTrigger value="departments">الأقسام</TabsTrigger>
        </TabsList>
        <AddUserDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen} onAddUser={handleAddUser}>
             <Button onClick={() => setIsAddUserOpen(true)} className={activeTab === 'learners' ? 'flex' : 'hidden'}>
                <PlusCircle className="ml-2 h-4 w-4" />
                إضافة متعلم جديد
            </Button>
        </AddUserDialog>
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
              <div className="text-2xl font-bold">{departments.length}</div>
               <p className="text-xs text-muted-foreground">
                إجمالي الميزانية: {departments.reduce((acc, d) => acc + d.trainingBudget, 0).toLocaleString()} SAR
              </p>
            </CardContent>
          </Card>
        </div>
        <UsersTable users={users} departments={departments} />
      </TabsContent>

      <TabsContent value="departments" className="space-y-4">
        <Card>
          <CardHeader className="text-right flex-row items-center justify-between">
            <div>
                <CardTitle>إدارة الأقسام</CardTitle>
                <CardDescription>
                عرض وتعديل ميزانيات التدريب لكل قسم.
                </CardDescription>
            </div>
            <AddDepartmentDialog open={isAddDepartmentOpen} onOpenChange={setIsAddDepartmentOpen} onAddDepartment={handleAddDepartment}>
                <Button onClick={() => setIsAddDepartmentOpen(true)}>
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إضافة قسم جديد
                </Button>
            </AddDepartmentDialog>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
                <DepartmentCard key={dept.id} department={dept} />
            ))}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
