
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
import type { User, Department } from '@/lib/types';
import { DepartmentCard } from '@/components/admin/departments/department-card';

export default function LearnersPage() {
  const [users, setUsers] = React.useState<User[]>(initialUsers);
  const [departments, setDepartments] = React.useState<Department[]>(initialDepartments);
  const [activeTab, setActiveTab] = React.useState('learners');

  // State for Add/Edit dialogs
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<User | null>(null);
  const [editingDepartment, setEditingDepartment] = React.useState<Department | null>(null);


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

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
    setEditingUser(null);
  }
  
  const handleAddDepartment = (newDepartment: Omit<Department, 'id' | 'employeeCount'>) => {
    const departmentWithDefaults: Department = {
      ...newDepartment,
      id: `d${departments.length + 1}`,
      employeeCount: 0,
    };
    setDepartments(prev => [departmentWithDefaults, ...prev]);
  };

  const handleUpdateDepartment = (updatedDepartment: Department) => {
    setDepartments(prev => prev.map(d => d.id === updatedDepartment.id ? updatedDepartment : d));
    setEditingDepartment(null);
  }

  const openEditUserDialog = (user: User) => {
    setEditingUser(user);
    setIsAddUserOpen(true);
  };
  
  const openEditDepartmentDialog = (department: Department) => {
    setEditingDepartment(department);
    setIsAddDepartmentOpen(true);
  };

  React.useEffect(() => {
    if (!isAddUserOpen) {
      setEditingUser(null);
    }
  }, [isAddUserOpen]);
  
  React.useEffect(() => {
    if (!isAddDepartmentOpen) {
      setEditingDepartment(null);
    }
  }, [isAddDepartmentOpen]);


  return (
    <Tabs defaultValue="learners" dir="rtl" className="space-y-4" value={activeTab} onValueChange={setActiveTab}>
      <div className="flex items-center justify-between">
        <TabsList>
          <TabsTrigger value="learners">المتعلمون</TabsTrigger>
          <TabsTrigger value="departments">الأقسام</TabsTrigger>
        </TabsList>
         <Button onClick={() => setIsAddUserOpen(true)} className={activeTab === 'learners' ? 'flex' : 'hidden'}>
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة متعلم جديد
        </Button>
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
        <UsersTable users={users} departments={departments} onEditUser={openEditUserDialog} />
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
             <Button onClick={() => setIsAddDepartmentOpen(true)}>
                <PlusCircle className="ml-2 h-4 w-4" />
                إضافة قسم جديد
            </Button>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
                <DepartmentCard key={dept.id} department={dept} onEdit={openEditDepartmentDialog} />
            ))}
          </CardContent>
        </Card>
      </TabsContent>
       <AddUserDialog 
          key={editingUser ? editingUser.id : 'add'}
          open={isAddUserOpen} 
          onOpenChange={setIsAddUserOpen} 
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          user={editingUser}
        />
        <AddDepartmentDialog
            key={editingDepartment ? editingDepartment.id : 'add-dept'}
            open={isAddDepartmentOpen}
            onOpenChange={setIsAddDepartmentOpen}
            onAddDepartment={handleAddDepartment}
            onUpdateDepartment={handleUpdateDepartment}
            department={editingDepartment}
        />
    </Tabs>
  );
}
