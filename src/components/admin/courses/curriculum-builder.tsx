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
import { UnitEditorSheet } from './unit-editor-sheet';

interface CurriculumBuilderProps {
  course: Course;
  courseRef: DocumentReference;
  setCourse: React.Dispatch<React.SetStateAction<Course | null>>;
}

const unitIcons: { [key in CourseUnitType]: React.ElementType } = {
  video: Video,
  article: FileText,
  'in-person': MapPin,
  quiz: HelpCircle,
};

export function CurriculumBuilder({
  course,
  courseRef,
  setCourse,
}: CurriculumBuilderProps) {
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [tempSectionTitle, setTempSectionTitle] = useState('');
  const [isUnitPickerOpen, setIsUnitPickerOpen] = useState(false);
  const [activeSectionForUnit, setActiveSectionForUnit] = useState<
    string | null
  >(null);
  const [editingUnit, setEditingUnit] = useState<CourseUnit | null>(null);

  const handleAddSection = async () => {
    const newSection: CourseSection = {
      id: `section_${Date.now()}`,
      title: 'قسم جديد',
      units: [],
    };
    const updatedCurriculum = [...(course.curriculum || []), newSection];
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    setCourse({ ...course, curriculum: updatedCurriculum });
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
    setCourse({ ...course, curriculum: updatedCurriculum });
    setEditingSection(null);
  };

  const openUnitPicker = (sectionId: string) => {
    setActiveSectionForUnit(sectionId);
    setIsUnitPickerOpen(true);
  };

  const handleUnitTypeSelect = async (type: CourseUnitType) => {
    if (!activeSectionForUnit) return;

    const newUnit: CourseUnit = {
      id: `unit_${Date.now()}`,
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
    setCourse({ ...course, curriculum: updatedCurriculum });
    setIsUnitPickerOpen(false);
    setEditingUnit(newUnit); // Open editor for the new unit
  };

  const handleUnitUpdate = async (updatedUnit: CourseUnit) => {
    const updatedCurriculum = course.curriculum.map(section => ({
        ...section,
        units: section.units.map(unit =>
            unit.id === updatedUnit.id ? { ...updatedUnit, isDraft: false } : unit
        )
    }));

    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    setCourse({ ...course, curriculum: updatedCurriculum });
    setEditingUnit(null);
  };

  const deleteSection = async (sectionId: string) => {
     const updatedCurriculum = course.curriculum.filter(s => s.id !== sectionId);
     await updateDoc(courseRef, { curriculum: updatedCurriculum });
     setCourse({ ...course, curriculum: updatedCurriculum });
  }

  const deleteUnit = async (unitId: string) => {
    const updatedCurriculum = course.curriculum.map(section => ({
        ...section,
        units: section.units.filter(u => u.id !== unitId)
    }));
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    setCourse({ ...course, curriculum: updatedCurriculum });
  }

  const defaultOpenValue = course.curriculum?.map(s => s.id) || [];

  return (
    <div className="space-y-6" dir="rtl">
      <Accordion type="multiple" defaultValue={defaultOpenValue} className="w-full">
        {(course.curriculum || []).map((section, index) => (
          <AccordionItem
            key={section.id}
            value={section.id}
            className="mb-4 rounded-2xl border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 group">
              <GripVertical className="h-5 w-5 text-muted-foreground/50 cursor-grab" />
              <AccordionTrigger className="p-0 flex-1 text-lg font-semibold hover:no-underline">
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
                  />
                ) : (
                  <span>
                    {index + 1}. {section.title}
                  </span>
                )}
              </AccordionTrigger>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => startEditingSection(section)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className='text-destructive hover:text-destructive' onClick={() => deleteSection(section.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <AccordionContent className="pt-4 pr-8 border-r mr-2 border-dashed">
              <div className="space-y-3">
                {section.units.map((unit) => {
                  const Icon = unitIcons[unit.type];
                  return (
                    <div
                      key={unit.id}
                      className="flex items-center gap-3 group p-2 rounded-lg hover:bg-muted cursor-pointer"
                      onClick={() => setEditingUnit(unit)}
                    >
                      <GripVertical className="h-5 w-5 text-muted-foreground/30 cursor-grab" />
                      <Icon className={`h-5 w-5 shrink-0 ${unit.isDraft ? 'text-muted-foreground' : 'text-primary'}`} />
                      <span className={`flex-1 ${unit.isDraft ? 'text-muted-foreground' : ''}`}>{unit.title}</span>
                       <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); setEditingUnit(unit)}}>
                          <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive" onClick={(e) => { e.stopPropagation(); deleteUnit(unit.id)}}>
                          <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
              <div className="pr-6 mt-4">
                 <Button
                  variant="ghost"
                  onClick={() => openUnitPicker(section.id)}
                  className="text-primary hover:text-primary"
                >
                  <PlusCircle className="ml-2 h-4 w-4" />
                  إضافة وحدة
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="text-center">
        <Button onClick={handleAddSection}>
          <PlusCircle className="ml-2 h-4 w-4" />
          إضافة قسم
        </Button>
      </div>
      <UnitTypePicker
        open={isUnitPickerOpen}
        onOpenChange={setIsUnitPickerOpen}
        onSelect={handleUnitTypeSelect}
      />
      <UnitEditorSheet
        unit={editingUnit}
        onOpenChange={() => setEditingUnit(null)}
        onSave={handleUnitUpdate}
      />
    </div>
  );
}
