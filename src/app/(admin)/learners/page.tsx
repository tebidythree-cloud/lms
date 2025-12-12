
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
import { UsersTable } from '@/components/admin/users/user-table';
import { AddUserDialog } from '@/components/admin/users/add-user-dialog';
import { AddDepartmentDialog } from '@/components/admin/departments/add-department-dialog';
import type { User, Department } from '@/lib/types';
import { DepartmentCard } from '@/components/admin/departments/department-card';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function LearnersPage() {
  const firestore = useFirestore();
  const { data: users, loading: usersLoading, error: usersError } = useCollection<User>(firestore ? collection(firestore, 'users') : null);
  const { data: departments, loading: departmentsLoading, error: departmentsError } = useCollection<Department>(firestore ? collection(firestore, 'departments') : null);
  
  const [activeTab, setActiveTab] = React.useState('learners');

  // State for Add/Edit dialogs
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<User | null>(null);
  const [editingDepartment, setEditingDepartment] = React.useState<Department | null>(null);


  const handleAddUser = async (newUser: Omit<User, 'id' | 'avatarUrl' | 'points' | 'status'>) => {
    if (!firestore) return;
    try {
        const userWithDefaults = {
            ...newUser,
            avatarUrl: `https://i.pravatar.cc/150?u=${Math.random()}`,
            points: 0,
            status: 'active' as const,
        };
        await addDoc(collection(firestore, 'users'), userWithDefaults);
        toast({ title: 'نجاح', description: 'تمت إضافة المتعلم بنجاح.' });
    } catch (error) {
        console.error("Error adding user: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'لم يتم إضافة المتعلم.' });
    }
  };

  const handleUpdateUser = async (updatedUser: User) => {
    if (!firestore || !updatedUser.id) return;
    try {
        const userRef = doc(firestore, 'users', updatedUser.id);
        await updateDoc(userRef, { ...updatedUser });
        toast({ title: 'نجاح', description: 'تم تحديث بيانات المتعلم بنجاح.' });
    } catch (error) {
        console.error("Error updating user: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'لم يتم تحديث المتعلم.' });
    }
    setEditingUser(null);
  }
  
  const handleAddDepartment = async (newDepartment: Omit<Department, 'id' | 'employeeCount'>) => {
     if (!firestore) return;
    try {
        const departmentWithDefaults = {
          ...newDepartment,
          employeeCount: 0,
        };
        await addDoc(collection(firestore, 'departments'), departmentWithDefaults);
        toast({ title: 'نجاح', description: 'تمت إضافة القسم بنجاح.' });
    } catch (error) {
        console.error("Error adding department: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'لم يتم إضافة القسم.' });
    }
  };

  const handleUpdateDepartment = async (updatedDepartment: Department) => {
    if (!firestore || !updatedDepartment.id) return;
    try {
        const deptRef = doc(firestore, 'departments', updatedDepartment.id);
        await updateDoc(deptRef, { ...updatedDepartment });
        toast({ title: 'نجاح', description: 'تم تحديث بيانات القسم بنجاح.' });
    } catch (error) {
        console.error("Error updating department: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'لم يتم تحديث القسم.' });
    }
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

  const safeUsers = users || [];
  const safeDepartments = departments || [];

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
              <div className="text-2xl font-bold">{usersLoading ? '...' : safeUsers.length}</div>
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
              <div className="text-2xl font-bold">{departmentsLoading ? '...' : safeDepartments.length}</div>
               <p className="text-xs text-muted-foreground">
                إجمالي الميزانية: {safeDepartments.reduce((acc, d) => acc + d.trainingBudget, 0).toLocaleString()} SAR
              </p>
            </CardContent>
          </Card>
        </div>
        <UsersTable users={safeUsers} departments={safeDepartments} onEditUser={openEditUserDialog} loading={usersLoading} />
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
             {departmentsLoading && <p>جاري تحميل الأقسام...</p>}
            {safeDepartments.map((dept) => (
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
          departments={safeDepartments}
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

    