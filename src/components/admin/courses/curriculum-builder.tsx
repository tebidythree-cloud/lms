
'use client';
import { useState } from 'react';
import {
  Course,
  CourseSection,
  CourseUnit,
  CourseUnitType,
} from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  PlusCircle,
  GripVertical,
  Pencil,
  Trash2,
  Video,
  FileText,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { updateDoc, DocumentReference } from 'firebase/firestore';
import { UnitTypePicker } from './unit-type-picker';

interface CurriculumBuilderProps {
  course: Course;
  courseRef: DocumentReference;
  setCourse: React.Dispatch<React.SetStateAction<Course | null>>;
  onSelectUnit: (unit: CourseUnit) => void;
  selectedUnitId?: string | null;
}

const unitDisplay: { [key in CourseUnitType]: { icon: React.ElementType, color: string, bgColor: string } } = {
  video: { icon: Video, color: 'text-red-600', bgColor: 'bg-red-100' },
  article: { icon: FileText, color: 'text-blue-600', bgColor: 'bg-blue-100' },
  'in-person': { icon: MapPin, color: 'text-green-600', bgColor: 'bg-green-100' },
  quiz: { icon: HelpCircle, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
};

export function CurriculumBuilder({
  course,
  courseRef,
  setCourse,
  onSelectUnit,
  selectedUnitId,
}: CurriculumBuilderProps) {
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [tempSectionTitle, setTempSectionTitle] = useState('');
  const [isUnitPickerOpen, setIsUnitPickerOpen] = useState(false);
  const [activeSectionForUnit, setActiveSectionForUnit] = useState<
    string | null
  >(null);

  const handleAddSection = async () => {
    const newSection: CourseSection = {
      id: `section_${Date.now()}`,
      title: 'قسم جديد',
      description: '',
      units: [],
    };
    const updatedCurriculum = [...(course.curriculum || []), newSection];
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    // The useDoc hook will update the course state automatically
  };

  const startEditingSection = (section: CourseSection) => {
    setEditingSection(section.id);
    setTempSectionTitle(section.title);
  };

  const handleSectionTitleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setTempSectionTitle(e.target.value);
  };

  const saveSectionTitle = async (sectionId: string) => {
    const updatedCurriculum = course.curriculum.map((section) => {
      if (section.id === sectionId) {
        return { ...section, title: tempSectionTitle };
      }
      return section;
    });
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    // The useDoc hook will update the course state automatically
    setEditingSection(null);
  };

  const openUnitPicker = (sectionId: string) => {
    setActiveSectionForUnit(sectionId);
    setIsUnitPickerOpen(true);
  };

  const handleUnitTypeSelect = async (type: CourseUnitType) => {
    if (!activeSectionForUnit) return;

    const newUnit: CourseUnit = {
      id: `unit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: 'وحدة بدون عنوان',
      type: type,
      isDraft: true,
    };

    const updatedCurriculum = course.curriculum.map((section) => {
      if (section.id === activeSectionForUnit) {
        return {
          ...section,
          units: [...section.units, newUnit],
        };
      }
      return section;
    });

    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    // The useDoc hook updates the course, which triggers a re-render.
    // The new unit is then passed to onSelectUnit in the parent component.
    onSelectUnit(newUnit);
    setIsUnitPickerOpen(false);
  };

  const deleteSection = async (sectionId: string) => {
     const updatedCurriculum = course.curriculum.filter(s => s.id !== sectionId);
     await updateDoc(courseRef, { curriculum: updatedCurriculum });
     // The useDoc hook will update the course state automatically
  }

  const deleteUnit = async (unitId: string) => {
    const updatedCurriculum = course.curriculum.map(section => ({
        ...section,
        units: section.units.filter(u => u.id !== unitId)
    }));
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    // The useDoc hook will update the course state automatically
  }

  const defaultOpenValue = course.curriculum?.map(s => s.id) || [];

  return (
    <div className="space-y-4" dir="rtl">
      <h2 className="text-xl font-bold mb-4">منهج الدورة</h2>
      <Accordion type="multiple" defaultValue={defaultOpenValue} className="w-full space-y-4">
        {(course.curriculum || []).map((section, index) => (
          <AccordionItem
            key={section.id}
            value={section.id}
            className="rounded-xl border bg-card p-0 shadow-sm overflow-hidden"
          >
            <div className="flex items-center gap-2 group p-4">
              <GripVertical className="h-5 w-5 text-muted-foreground/50 cursor-grab" />
              <AccordionTrigger className="p-0 flex-1 hover:no-underline flex flex-col items-start gap-1">
                {editingSection === section.id ? (
                  <Input
                    value={tempSectionTitle}
                    onChange={handleSectionTitleChange}
                    onBlur={() => saveSectionTitle(section.id)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && saveSectionTitle(section.id)
                    }
                    className="text-lg font-semibold"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <>
                    <span className="text-lg font-semibold text-right">
                        {index + 1}. {section.title}
                    </span>
                    {section.description && (
                         <span className="text-sm text-muted-foreground font-normal text-right">
                           {section.description}
                         </span>
                    )}
                  </>
                )}
              </AccordionTrigger>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => startEditingSection(section)}
                className='h-8 w-8'
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className='text-destructive hover:text-destructive h-8 w-8' onClick={() => deleteSection(section.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <AccordionContent className="pb-4 pr-10 pl-4 border-r mr-6 border-dashed">
              <div className="space-y-2">
                {section.units.map((unit) => {
                  const display = unitDisplay[unit.type];
                  const isUntitled = !unit.title || unit.title === "وحدة بدون عنوان";
                  return (
                    <div
                      key={unit.id}
                      className={`flex items-center gap-3 group p-3 rounded-lg cursor-pointer transition-colors ${selectedUnitId === unit.id ? 'bg-primary/10' : 'hover:bg-muted'}`}
                      onClick={() => onSelectUnit(unit)}
                    >
                      <GripVertical className="h-5 w-5 text-muted-foreground/30 cursor-grab" />
                      <div className={`flex items-center justify-center h-7 w-7 rounded-full ${display.bgColor} ${isUntitled ? 'opacity-60' : ''}`}>
                          <display.icon className={`h-4 w-4 ${display.color}`} />
                      </div>
                      <span className={`flex-1 ${isUntitled ? 'text-muted-foreground' : ''}`}>{unit.title}</span>
                       <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteUnit(unit.id)}}>
                          <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4">
                 <Button
                  variant="ghost"
                  onClick={() => openUnitPicker(section.id)}
                  className="text-primary hover:text-primary w-full justify-start"
                >
                  <PlusCircle className="ml-2 h-4 w-4" />
                  إضافة وحدة
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="text-center pt-4">
        <Button onClick={handleAddSection} variant="outline" className="w-full">
          <PlusCircle className="ml-2 h-4 w-4" />
          إضافة قسم جديد
        </Button>
      </div>
      <UnitTypePicker
        open={isUnitPickerOpen}
        onOpenChange={setIsUnitPickerOpen}
        onSelect={handleUnitTypeSelect}
      />
    </div>
  );
}
