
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
import React, { useEffect } from 'react';
import type { Department } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, { message: 'يجب أن يكون اسم القسم من حرفين على الأقل.' }),
  trainingBudget: z.coerce.number().min(0, { message: 'الرجاء إدخال قيمة صالحة للميزانية.' }),
});

type NewDepartment = z.infer<typeof formSchema>;

type AddDepartmentDialogProps = {
    children?: React.ReactNode;
    department?: Department | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onAddDepartment?: (department: NewDepartment) => void;
    onUpdateDepartment?: (department: Department) => void;
};


export function AddDepartmentDialog({ children, department, open, onOpenChange, onAddDepartment, onUpdateDepartment }: AddDepartmentDialogProps) {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
          name: '',
          trainingBudget: 0,
        },
      });

      useEffect(() => {
        if (open) {
            if (department) {
                form.reset({
                    name: department.name,
                    trainingBudget: department.trainingBudget
                });
            } else {
                form.reset({
                    name: '',
                    trainingBudget: 0,
                });
            }
        }
    }, [department, open, form]);
    
      function onSubmit(values: z.infer<typeof formSchema>) {
        if (department) {
            onUpdateDepartment?.({ ...department, ...values });
        } else {
            onAddDepartment?.(values);
        }
        onOpenChange?.(false);
      }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent dir="rtl" className="sm:max-w-[425px]">
        <DialogHeader className="text-right">
          <DialogTitle>{department ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}</DialogTitle>
          <DialogDescription>
            {department ? 'قم بتحديث تفاصيل القسم هنا.' : 'أدخل تفاصيل القسم الجديد لإضافته للنظام.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4 text-right">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>اسم القسم</FormLabel>
                            <FormControl>
                                <Input placeholder="مثال: قسم التسويق" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="trainingBudget"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>ميزانية التدريب (SAR)</FormLabel>
                            <FormControl>
                                <Input dir="ltr" className="text-left" type="number" placeholder="50000" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter className="!justify-start pt-4 gap-2 flex-row-reverse">
                    <Button type="submit">{department ? 'حفظ التغييرات' : 'إضافة قسم'}</Button>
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
