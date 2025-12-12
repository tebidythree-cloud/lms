
'use client';

import * as React from 'react';
import { PlusCircle, Users, Building, UploadCloud } from 'lucide-react';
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
import type { User, Department, UserRole } from '@/lib/types';
import { DepartmentCard } from '@/components/admin/departments/department-card';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, doc, updateDoc, writeBatch, where, query, getDocs } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { ImportCsvDialog } from '@/components/admin/users/import-csv-dialog';

type CsvUser = {
  'Full Name': string;
  Email: string;
  Department: string;
  Role: UserRole;
  'Job Title': string;
  'Employee ID': string;
};

export default function LearnersPage() {
  const firestore = useFirestore();
  const { data: users, loading: usersLoading, error: usersError, setData: setUsers } = useCollection<User>(firestore ? collection(firestore, 'users') : null);
  const { data: departments, loading: departmentsLoading, error: departmentsError, setData: setDepartments } = useCollection<Department>(firestore ? collection(firestore, 'departments') : null);
  
  const [activeTab, setActiveTab] = React.useState('learners');

  // State for Add/Edit dialogs
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = React.useState(false);
  const [isImportCsvOpen, setIsImportCsvOpen] = React.useState(false);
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
        const docRef = await addDoc(collection(firestore, 'users'), userWithDefaults);
        setUsers(prev => prev ? [...prev, {id: docRef.id, ...userWithDefaults}] : [{id: docRef.id, ...userWithDefaults}]);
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
        setUsers(prev => prev ? prev.map(u => u.id === updatedUser.id ? updatedUser : u) : []);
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
        const docRef = await addDoc(collection(firestore, 'departments'), departmentWithDefaults);
        setDepartments(prev => prev ? [...prev, {id: docRef.id, ...departmentWithDefaults}] : [{id: docRef.id, ...departmentWithDefaults}]);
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
        setDepartments(prev => prev ? prev.map(d => d.id === updatedDepartment.id ? updatedDepartment : d) : []);
        toast({ title: 'نجاح', description: 'تم تحديث بيانات القسم بنجاح.' });
    } catch (error) {
        console.error("Error updating department: ", error);
        toast({ variant: 'destructive', title: 'خطأ', description: 'لم يتم تحديث القسم.' });
    }
    setEditingDepartment(null);
  }

  const handleBulkImport = async (importedUsers: CsvUser[]) => {
    if (!firestore || !departments) return;

    try {
        const existingDeptNames = departments.map(d => d.name);
        const newDeptNames = [...new Set(importedUsers.map(u => u.Department).filter(deptName => !existingDeptNames.includes(deptName)))];
        
        const newDepartments: Department[] = [];
        // Create new departments first
        for (const deptName of newDeptNames) {
            const newDeptData = { name: deptName, employeeCount: 0, trainingBudget: 0 };
            const docRef = await addDoc(collection(firestore, 'departments'), newDeptData);
            newDepartments.push({ id: docRef.id, ...newDeptData });
        }

        const allDepartments = [...departments, ...newDepartments];
        if (newDepartments.length > 0) {
            setDepartments(allDepartments);
        }

        const batch = writeBatch(firestore);
        const newUsers: User[] = [];

        importedUsers.forEach(csvUser => {
            const department = allDepartments.find(d => d.name === csvUser.Department);
            if (!department || !department.id) return; // Should not happen

            const userRef = doc(collection(firestore, 'users'));
            const newUser: Omit<User, 'id'> = {
                name: csvUser['Full Name'],
                email: csvUser.Email,
                jobTitle: csvUser['Job Title'],
                departmentId: department.id,
                role: (csvUser.Role || 'learner') as UserRole,
                status: 'active',
                points: 0,
                avatarUrl: `https://i.pravatar.cc/150?u=${csvUser.Email}`
            };
            batch.set(userRef, newUser);
            newUsers.push({ id: userRef.id, ...newUser });
        });

        await batch.commit();

        // After commit, the IDs in `newUsers` are just placeholders.
        // We will refetch from the collection to get the final state,
        // but for immediate UI update, we can add them without real IDs.
        // A better approach would be to refetch, but this is a quick UI update.
        // For now, we will add the users to the state with placeholder IDs and let the onSnapshot update it
        setUsers(prev => (prev ? [...prev, ...newUsers.map(u => ({...u, id: Math.random().toString()}))] : newUsers));


        toast({
            title: 'نجاح الاستيراد',
            description: `تم استيراد ${newUsers.length} متعلم بنجاح. ${newDepartments.length > 0 ? `وتم إنشاء ${newDepartments.length} قسم جديد.` : ''}`
        });

    } catch (error) {
        console.error("Error during bulk import: ", error);
        toast({
            variant: 'destructive',
            title: 'خطأ في الاستيراد',
            description: 'حدث خطأ أثناء حفظ البيانات. لم يتم استيراد أي مستخدم.'
        });
    }
  };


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
         <div className={`gap-2 ${activeTab === 'learners' ? 'flex' : 'hidden'}`}>
             <Button variant="outline" onClick={() => setIsImportCsvOpen(true)}>
                <UploadCloud className="ml-2 h-4 w-4" />
                استيراد CSV
            </Button>
            <Button onClick={() => setIsAddUserOpen(true)}>
                <PlusCircle className="ml-2 h-4 w-4" />
                إضافة متعلم
            </Button>
        </div>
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
             {(departmentsLoading || usersLoading) && <p>جاري تحميل الأقسام...</p>}
            {safeDepartments.map((dept) => {
                const employeeCount = safeUsers.filter(u => u.departmentId === dept.id).length;
                return <DepartmentCard key={dept.id} department={{...dept, employeeCount}} onEdit={openEditDepartmentDialog} />
            })}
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
         <ImportCsvDialog
            open={isImportCsvOpen}
            onOpenChange={setIsImportCsvOpen}
            onImport={handleBulkImport}
            existingDepartments={safeDepartments.map(d => d.name)}
        />
    </Tabs>
  );
}

    