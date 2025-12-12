'use client';

import React, { useState } from 'react';
import { useFieldArray, Control } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { GripVertical, PlaySquare, MapPin, FileText, Trash2, PlusCircle } from 'lucide-react';
import type { CourseSection, CourseUnit } from '@/lib/types';
import { AddUnitDialog } from './add-unit-dialog';

interface CurriculumBuilderProps {
  control: Control<any>;
}

export function CurriculumBuilder({ control }: CurriculumBuilderProps) {
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'curriculum',
  });

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [isAddUnitOpen, setIsAddUnitOpen] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState<number | null>(null);

  const handleAddSection = () => {
    if (newSectionTitle.trim() !== '') {
      append({
        id: `sec_${Date.now()}`,
        title: newSectionTitle,
        units: [],
      });
      setNewSectionTitle('');
    }
  };

  const handleAddUnitClick = (sectionIndex: number) => {
    setActiveSectionIndex(sectionIndex);
    setIsAddUnitOpen(true);
  };
  
  const handleAddUnit = (unit: Omit<CourseUnit, 'id'>) => {
    if (activeSectionIndex === null) return;
    const section = fields[activeSectionIndex] as any;
    const newUnit = { ...unit, id: `unit_${Date.now()}` };
    const updatedUnits = [...section.units, newUnit];
    update(activeSectionIndex, { ...section, units: updatedUnits });
  };
  
  const handleRemoveUnit = (sectionIndex: number, unitIndex: number) => {
    const section = fields[sectionIndex] as any;
    const updatedUnits = section.units.filter((_: any, i: number) => i !== unitIndex);
    update(sectionIndex, { ...section, units: updatedUnits });
  };

  const unitIcons: { [key in CourseUnit['type']]: React.ElementType } = {
    video: PlaySquare,
    article: FileText,
    'in-person': MapPin,
  };

  return (
    <Card dir="rtl">
      <CardHeader>
        <CardTitle>المنهج الدراسي</CardTitle>
        <CardDescription>
          قم ببناء محتوى الدورة عن طريق إضافة أقسام ووحدات دراسية.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Accordion type="multiple" className="w-full space-y-4">
          {(fields as CourseSection[]).map((section, sectionIndex) => (
            <AccordionItem key={section.id} value={section.id} className="bg-muted/50 rounded-lg px-4 border-b-0">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-4 text-lg font-semibold">
                  <GripVertical className="h-5 w-5 text-muted-foreground" />
                  {section.title}
                </div>
              </AccordionTrigger>
              <AccordionContent className="bg-background rounded-b-md p-4 space-y-3">
                {section.units.map((unit, unitIndex) => {
                  const Icon = unitIcons[unit.type];
                  return (
                    <div key={unit.id} className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                        <Icon className="h-5 w-5 text-primary" />
                        <span className="font-medium">{unit.title}</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        {unit.type === 'in-person' && <Badge variant="outline">جلسة حضورية</Badge>}
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveUnit(sectionIndex, unitIndex)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                <Button variant="outline" size="sm" onClick={() => handleAddUnitClick(sectionIndex)} className="mt-4 w-full">
                  <PlusCircle className="ml-2 h-4 w-4" />
                  إضافة وحدة
                </Button>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="flex gap-2 pt-4 border-t">
          <Input
            placeholder="عنوان القسم الجديد (مثال: المقدمة)"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
          />
          <Button onClick={handleAddSection}>إضافة قسم</Button>
        </div>
      </CardContent>
      <AddUnitDialog 
        open={isAddUnitOpen}
        onOpenChange={setIsAddUnitOpen}
        onAddUnit={handleAddUnit}
      />
    </Card>
  );
}
