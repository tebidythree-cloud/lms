
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Users } from 'lucide-react';
import type { Department } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

type DepartmentCardProps = {
    department: Department;
    onEdit: (department: Department) => void;
};

export function DepartmentCard({ department, onEdit }: DepartmentCardProps) {
    return (
        <Card className="flex flex-col">
            <CardHeader className="text-right flex-row items-start justify-between">
                <div>
                    <CardTitle>{department.name}</CardTitle>
                    <CardDescription>{department.employeeCount} موظف</CardDescription>
                </div>
                 <Badge variant="outline">{department.trainingBudget.toLocaleString()} SAR</Badge>
            </CardHeader>
            <CardContent className="flex-grow">
                {/* Future content can go here, like top learners from the dept */}
            </CardContent>
            <CardFooter className="bg-muted/50 p-2 border-t justify-end">
                <Button variant="ghost" size="sm" onClick={() => onEdit(department)}>
                    <Edit className="ml-2 h-4 w-4" />
                    تعديل
                </Button>
            </CardFooter>
        </Card>
    );
}
