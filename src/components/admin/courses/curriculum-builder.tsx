'use client';

import React, { useState } from 'react';
import { useFieldArray, Control, UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  GripVertical,
  PlaySquare,
  MapPin,
  FileText,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import type { CourseSection, CourseUnit } from '@/lib/types';
import { AddUnitDialog } from './add-unit-dialog';
import { Badge } from '@/components/ui/badge';

interface CurriculumBuilderProps {
  control: Control<any>;
  onSave: (curriculum: any) => Promise<void>;
}

export function CurriculumBuilder({
  control,
  onSave,
}: CurriculumBuilderProps) {
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'curriculum',
  });

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [isAddUnitOpen, setIsAddUnitOpen] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState<number | null>(
    null
  );

  const handleAddSection = () => {
    if (newSectionTitle.trim() !== '') {
      const newSection = {
        id: `sec_${Date.now()}`,
        title: newSectionTitle,
        units: [],
      };
      append(newSection);
      onSave([...fields, newSection]);
      setNewSectionTitle('');
    }
  };
  
  const handleRemoveSection = (sectionIndex: number) => {
    remove(sectionIndex);
    const updatedCurriculum = fields.filter((_, i) => i !== sectionIndex);
    onSave(updatedCurriculum);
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
    onSave(fields.map((s, i) => i === activeSectionIndex ? {...s, units: updatedUnits} : s));
  };

  const handleRemoveUnit = (sectionIndex: number, unitIndex: number) => {
    const section = fields[sectionIndex] as any;
    const updatedUnits = section.units.filter(
      (_: any, i: number) => i !== unitIndex
    );
    update(sectionIndex, { ...section, units: updatedUnits });
    onSave(fields.map((s, i) => i === sectionIndex ? {...s, units: updatedUnits} : s));
  };

  const unitIcons: { [key in CourseUnit['type']]: React.ElementType } = {
    video: PlaySquare,
    article: FileText,
    'in-person': MapPin,
  };

  return (
    <div dir="rtl" className="mx-auto max-w-4xl">
      <Card className="border-0 shadow-none">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">منهج الدورة الدراسي</CardTitle>
          <CardDescription>
            قم ببناء محتوى الدورة عن طريق إضافة أقسام ووحدات دراسية.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Accordion type="multiple" className="w-full space-y-4">
            {(fields as any[]).map((section, sectionIndex) => (
              <AccordionItem
                key={section.id}
                value={section.id}
                className="rounded-xl border bg-card px-4"
              >
                <AccordionTrigger className="py-5 hover:no-underline">
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-4 text-lg font-semibold">
                      <GripVertical className="h-5 w-5 text-muted-foreground" />
                      {section.title}
                    </div>
                     <Button variant="ghost" size="icon" className='mr-auto' onClick={(e) => { e.stopPropagation(); handleRemoveSection(sectionIndex); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="rounded-b-md p-4 pt-0 space-y-3">
                  {section.units.map((unit: CourseUnit, unitIndex: number) => {
                    const Icon = unitIcons[unit.type];
                    return (
                      <div
                        key={unit.id}
                        className="flex items-center justify-between rounded-lg border bg-background p-3 hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="h-5 w-5 cursor-grab text-muted-foreground" />
                          <Icon className="h-5 w-5 text-primary" />
                          <span className="font-medium">{unit.title}</span>
                          {unit.type === 'in-person' && (
                            <Badge variant="outline">جلسة حضورية</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleRemoveUnit(sectionIndex, unitIndex)
                            }
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                   {(section.units.length === 0) && 
                    <div className='text-center text-muted-foreground p-4'>هذا القسم فارغ حاليًا.</div>
                  }
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddUnitClick(sectionIndex)}
                    className="mt-4 w-full"
                  >
                    <PlusCircle className="ml-2 h-4 w-4" />
                    إضافة وحدة
                  </Button>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="flex gap-2 rounded-lg border p-4">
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
    </div>
  );
}

    