
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
  } from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { User, Department, UserRole } from '@/lib/types';
import React, { useEffect } from 'react';

const formSchema = z.object({
  name: z.string().min(2, { message: 'يجب أن يكون الاسم من حرفين على الأقل.' }),
  email: z.string().email({ message: 'الرجاء إدخال بريد إلكتروني صالح.' }),
  jobTitle: z.string().min(2, { message: 'الرجاء إدخال المسمى الوظيفي.' }),
  departmentId: z.string({ required_error: 'الرجاء اختيار قسم.' }),
  role: z.enum(['admin', 'learner'], { required_error: 'الرجاء اختيار دور.' }),
});

type FormValues = z.infer<typeof formSchema>;

type AddUserDialogProps = {
    children?: React.ReactNode;
    user?: User | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onAddUser?: (user: Omit<User, 'id' | 'avatarUrl' | 'points' | 'status'>) => void;
    onUpdateUser?: (user: User) => void;
    departments: Department[];
};


export function AddUserDialog({ children, user, open, onOpenChange, onAddUser, onUpdateUser, departments }: AddUserDialogProps) {
    const isEditMode = !!user;
    
    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: isEditMode ? {
            name: user.name,
            email: user.email,
            jobTitle: user.jobTitle,
            departmentId: user.departmentId,
            role: user.role,
        } : {
          name: '',
          email: '',
          jobTitle: '',
          role: 'learner',
        },
      });

      useEffect(() => {
        if (open) {
          form.reset(isEditMode ? {
            name: user.name,
            email: user.email,
            jobTitle: user.jobTitle,
            departmentId: user.departmentId,
            role: user.role,
        } : {
          name: '',
          email: '',
          jobTitle: '',
          departmentId: undefined,
          role: 'learner',
        });
        }
    }, [user, open, form, isEditMode]);
    
      function onSubmit(values: FormValues) {
        if (isEditMode && user) {
            onUpdateUser?.({ ...user, ...values, role: values.role as UserRole });
        } else {
            const userToSubmit = { ...values, role: values.role as UserRole};
            onAddUser?.(userToSubmit);
        }
        onOpenChange?.(false);
      }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent dir="rtl" className="sm:max-w-[425px]">
        <DialogHeader className="text-right">
          <DialogTitle>{isEditMode ? 'تعديل بيانات المتعلم' : 'إضافة متعلم جديد'}</DialogTitle>
          <DialogDescription>
            {isEditMode ? 'قم بتحديث تفاصيل المتعلم هنا.' : 'أدخل تفاصيل المتعلم الجديد لإضافته للنظام.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 text-right">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>الاسم الكامل</FormLabel>
                            <FormControl>
                                <Input placeholder="مثال: خالد الأحمد" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>البريد الإلكتروني</FormLabel>
                            <FormControl>
                                <Input dir="ltr" className="text-left" placeholder="k.ahmad@company.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="jobTitle"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>المسمى الوظيفي</FormLabel>
                            <FormControl>
                                <Input placeholder="مثال: مدير تسويق" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="departmentId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>القسم</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} dir="rtl">
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="اختر قسمًا" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {departments.map((dept) => (
                                <SelectItem key={dept.id} value={dept.id!}>{dept.name}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>الدور</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} dir="rtl">
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="اختر دورًا" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="learner">متعلم</SelectItem>
                                <SelectItem value="admin">مسؤول</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter className="!justify-start pt-4 gap-2 flex-row-reverse">
                    <Button type="submit">{isEditMode ? 'حفظ التغييرات' : 'إضافة متعلم'}</Button>
                     <Button type="button" variant="ghost" onClick={() => onOpenChange?.(false)}>
                        إلغاء
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
