'use client';
import React, { useState, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type {
  Course,
  CourseSection,
  CourseUnit,
} from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  PlusCircle,
  GripVertical,
  Pencil,
  Trash2,
  Book,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { updateDoc, DocumentReference } from 'firebase/firestore';
import { cn } from '@/lib/utils';

interface CurriculumBuilderProps {
  course: Course;
  courseRef: DocumentReference;
  setCourse: React.Dispatch<React.SetStateAction<Course | null>>;
  onSelectUnit: (unit: CourseUnit) => void;
  selectedUnitId?: string | null;
}

// --- Draggable Components ---

function SortableUnit({
  unit,
  onSelectUnit,
  selectedUnitId,
  deleteUnit,
}: {
  unit: CourseUnit;
  onSelectUnit: (unit: CourseUnit) => void;
  selectedUnitId?: string | null;
  deleteUnit: (unitId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: unit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isUntitled = !unit.title || unit.title === 'وحدة بدون عنوان';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 group p-3 rounded-lg cursor-pointer transition-colors',
        selectedUnitId === unit.id ? 'bg-primary/10' : 'hover:bg-muted'
      )}
      onClick={() => onSelectUnit(unit)}
    >
      <button {...attributes} {...listeners} className="cursor-grab">
        <GripVertical className="h-5 w-5 text-muted-foreground/30" />
      </button>
      <div
        className={cn(
            'flex items-center justify-center h-7 w-7 rounded-full bg-blue-100',
            isUntitled ? 'opacity-60' : ''
        )}
      >
        <Book className="h-4 w-4 text-blue-600" />
      </div>
      <span className={cn('flex-1', isUntitled ? 'text-muted-foreground' : '')}>
        {unit.title}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive"
        onClick={(e) => {
          e.stopPropagation();
          deleteUnit(unit.id);
        }}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

function SortableSection({
  section,
  index,
  startEditingSection,
  editingSection,
  tempSectionTitle,
  handleSectionTitleChange,
  saveSectionTitle,
  deleteSection,
  addUnit,
  children
}: {
  section: CourseSection;
  index: number;
  startEditingSection: (section: CourseSection) => void;
  editingSection: string | null;
  tempSectionTitle: string;
  handleSectionTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  saveSectionTitle: (sectionId: string) => void;
  deleteSection: (sectionId: string) => void;
  addUnit: (sectionId: string) => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 'auto'
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <AccordionItem
        value={section.id}
        className="rounded-xl border bg-card p-0 shadow-sm overflow-hidden"
      >
        <div className="flex items-center gap-2 group p-4">
          <button {...attributes} {...listeners} className="cursor-grab">
            <GripVertical className="h-5 w-5 text-muted-foreground/50" />
          </button>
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
            className="h-8 w-8"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive h-8 w-8"
            onClick={() => deleteSection(section.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <AccordionContent className="pb-4 pr-10 pl-4 border-r mr-6 border-dashed">
            {children}
            <div className="mt-4">
                <Button
                variant="ghost"
                onClick={() => addUnit(section.id)}
                className="text-primary hover:text-primary w-full justify-start"
                >
                <PlusCircle className="ml-2 h-4 w-4" />
                إضافة وحدة
                </Button>
            </div>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
}

// --- Main Builder ---

export function CurriculumBuilder({
  course,
  courseRef,
  setCourse,
  onSelectUnit,
  selectedUnitId,
}: CurriculumBuilderProps) {
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [tempSectionTitle, setTempSectionTitle] = useState('');
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const curriculum = course.curriculum || [];
  const sensors = useSensors(useSensor(PointerSensor));

  const items = useMemo(() => {
    const allItems: {id: string, type: 'section' | 'unit', data: CourseSection | CourseUnit, parentId?: string}[] = [];
    curriculum.forEach(section => {
      allItems.push({id: section.id, type: 'section', data: section});
      section.units.forEach(unit => {
        allItems.push({id: unit.id, type: 'unit', data: unit, parentId: section.id});
      });
    });
    return allItems;
  }, [curriculum]);
  
  const activeItem = useMemo(() => items.find(item => item.id === activeDragId), [activeDragId, items]);

  const handleAddSection = async () => {
    const newSection: CourseSection = {
      id: `section_${Date.now()}`,
      title: 'قسم جديد',
      description: '',
      units: [],
    };
    const updatedCurriculum = [...curriculum, newSection];
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
  };

  const startEditingSection = (section: CourseSection) => {
    setEditingSection(section.id);
    setTempSectionTitle(section.title);
  };

  const handleSectionTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempSectionTitle(e.target.value);
  };

  const saveSectionTitle = async (sectionId: string) => {
    const updatedCurriculum = curriculum.map((section) =>
      section.id === sectionId ? { ...section, title: tempSectionTitle } : section
    );
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    setEditingSection(null);
  };

  const addUnit = async (sectionId: string) => {
    const newUnit: CourseUnit = {
      id: `unit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: 'وحدة بدون عنوان',
      isDraft: true,
      blocks: [
        {
          id: `block_${Date.now()}`,
          type: 'text',
          content: 'ابدأ بكتابة محتوى الدرس هنا.'
        }
      ]
    };
    const updatedCurriculum = curriculum.map((section) =>
      section.id === sectionId
        ? { ...section, units: [...section.units, newUnit] }
        : section
    );
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
    onSelectUnit(newUnit);
  };

  const deleteSection = async (sectionId: string) => {
    const updatedCurriculum = curriculum.filter((s) => s.id !== sectionId);
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
  };

  const deleteUnit = async (unitId: string) => {
    const updatedCurriculum = curriculum.map((section) => ({
      ...section,
      units: section.units.filter((u) => u.id !== unitId),
    }));
    await updateDoc(courseRef, { curriculum: updatedCurriculum });
  };

  const handleDragStart = (event: DragStartEvent) => {
      setActiveDragId(event.active.id as string);
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
  
    const activeItem = items.find(i => i.id === active.id);
    const overItem = items.find(i => i.id === over.id);
  
    if (!activeItem || !overItem) return;
  
    let newCurriculum = JSON.parse(JSON.stringify(curriculum));
  
    if (activeItem.type === 'section' && overItem.type === 'section') {
      // Reordering sections
      const oldIndex = curriculum.findIndex(s => s.id === active.id);
      const newIndex = curriculum.findIndex(s => s.id === over.id);
      newCurriculum = arrayMove(newCurriculum, oldIndex, newIndex);
    } else if (activeItem.type === 'unit') {
      // Reordering units
      const sourceSectionIndex = curriculum.findIndex(s => s.id === activeItem.parentId);
      const sourceUnitIndex = curriculum[sourceSectionIndex].units.findIndex(u => u.id === active.id);
      
      const destinationSectionId = overItem.type === 'unit' ? overItem.parentId : overItem.id;
      const destinationSectionIndex = curriculum.findIndex(s => s.id === destinationSectionId);
      
      const [movedUnit] = newCurriculum[sourceSectionIndex].units.splice(sourceUnitIndex, 1);
      
      if (overItem.type === 'unit') {
        const destinationUnitIndex = newCurriculum[destinationSectionIndex].units.findIndex(u => u.id === over.id);
        newCurriculum[destinationSectionIndex].units.splice(destinationUnitIndex, 0, movedUnit);
      } else { // Dropped on a section
        newCurriculum[destinationSectionIndex].units.push(movedUnit);
      }
    }
  
    if (JSON.stringify(newCurriculum) !== JSON.stringify(curriculum)) {
      await updateDoc(courseRef, { curriculum: newCurriculum });
    }
  };

  const defaultOpenValue = curriculum.map((s) => s.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4" dir="rtl">
        <h2 className="text-xl font-bold mb-4">منهج الدورة</h2>
        <Accordion type="multiple" defaultValue={defaultOpenValue} className="w-full space-y-4">
          <SortableContext items={curriculum.map(s => s.id)} strategy={verticalListSortingStrategy}>
            {curriculum.map((section, index) => (
              <SortableSection
                key={section.id}
                section={section}
                index={index}
                startEditingSection={startEditingSection}
                editingSection={editingSection}
                tempSectionTitle={tempSectionTitle}
                handleSectionTitleChange={handleSectionTitleChange}
                saveSectionTitle={saveSectionTitle}
                deleteSection={deleteSection}
                addUnit={addUnit}
              >
                  <SortableContext items={section.units.map(u => u.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                      {section.units.map((unit) => (
                        <SortableUnit
                          key={unit.id}
                          unit={unit}
                          onSelectUnit={onSelectUnit}
                          selectedUnitId={selectedUnitId}
                          deleteUnit={deleteUnit}
                        />
                      ))}
                    </div>
                  </SortableContext>
              </SortableSection>
            ))}
          </SortableContext>
        </Accordion>

        <div className="text-center pt-4">
          <Button onClick={handleAddSection} variant="outline" className="w-full">
            <PlusCircle className="ml-2 h-4 w-4" />
            إضافة قسم جديد
          </Button>
        </div>
         <DragOverlay>
            {activeItem?.type === 'section' && (
                <div className='rounded-xl border bg-card p-4 shadow-lg flex items-center gap-2'>
                    <GripVertical className="h-5 w-5 text-muted-foreground/50" />
                    <span className="text-lg font-semibold text-right">
                        {(activeItem.data as CourseSection).title}
                    </span>
                </div>
            )}
            {activeItem?.type === 'unit' && (
                <div className='flex items-center gap-3 group p-3 rounded-lg bg-card shadow-lg'>
                    <GripVertical className="h-5 w-5 text-muted-foreground/30" />
                     <div className='flex items-center justify-center h-7 w-7 rounded-full bg-blue-100'>
                        <Book className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className='flex-1'>{(activeItem.data as CourseUnit).title}</span>
                </div>
            )}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
