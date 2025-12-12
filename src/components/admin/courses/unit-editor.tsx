'use client';

import React from 'react';
import type { CourseUnit, ContentBlock } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ContentBlockEditor } from './content-block-editor';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { BlockSelector } from './block-selector';
import { cn } from '@/lib/utils';
import { useDebouncedCallback } from 'use-debounce';


const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

function SortableBlockItem({ 
    block,
    onBlockChange,
    onDelete,
}: {
    block: ContentBlock;
    onBlockChange: (blockId: string, updatedBlock: ContentBlock) => void;
    onDelete: (blockId: string) => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: block.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="group relative">
             <div className={cn("absolute top-1/2 -translate-y-1/2 -left-8 opacity-0 group-hover:opacity-100 transition-opacity", 
                isDragging && "opacity-0" // Hide handle while dragging
            )}>
                <button {...attributes} {...listeners} className="cursor-grab p-1">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
            </div>
            <ContentBlockEditor 
                block={block}
                onChange={(updatedBlock) => onBlockChange(block.id, updatedBlock)}
                onDelete={() => onDelete(block.id)}
            />
        </div>
    );
}


function UnitEditor({ unit, onUnitChange: onUnitChangeProp }: { unit: CourseUnit, onUnitChange: (updater: React.SetStateAction<CourseUnit>) => void }) {
    
    const [activeId, setActiveId] = React.useState<string | null>(null);
    const sensors = useSensors(useSensor(PointerSensor));

    const onUnitChange = useDebouncedCallback(onUnitChangeProp, 300);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onUnitChangeProp(prevUnit => ({ ...prevUnit, title: e.target.value }));
    };

    const handleBlockChange = (blockId: string, updatedBlock: ContentBlock) => {
        onUnitChangeProp(prevUnit => ({
            ...prevUnit,
            blocks: prevUnit.blocks.map(b => b.id === blockId ? updatedBlock : b)
        }));
    };
    
    const addBlock = React.useCallback((index: number, type: ContentBlock['type']) => {
        const createNewBlock = (): ContentBlock => {
            const id = generateId('block');
            switch (type) {
                case 'video':
                    return { id, type: 'video', url: '' };
                case 'image':
                    return { id, type: 'image', url: '', caption: '' };
                case 'quiz':
                    return { id, type: 'quiz', questions: [] };
                case 'file':
                    return { id, type: 'file', url: '', fileName: '', fileSize: 0, fileType: '' };
                case 'text':
                default:
                    return { id, type: 'text', content: '' };
            }
        };
        const newBlock = createNewBlock();
        
        onUnitChangeProp(prevUnit => {
            const newBlocks = [...prevUnit.blocks];
            newBlocks.splice(index + 1, 0, newBlock);
            return { ...prevUnit, blocks: newBlocks };
        });
    }, [onUnitChangeProp]);

    const deleteBlock = (blockId: string) => {
        onUnitChangeProp(prevUnit => {
            if (prevUnit.blocks.length <= 1) return prevUnit;
            return {
                ...prevUnit,
                blocks: prevUnit.blocks.filter(b => b.id !== blockId)
            };
        });
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveId(null);
        const { active, over } = event;
        if (over && active.id !== over.id) {
            onUnitChangeProp(prevUnit => {
                const oldIndex = prevUnit.blocks.findIndex(b => b.id === active.id);
                const newIndex = prevUnit.blocks.findIndex(b => b.id === over.id);
                return { ...prevUnit, blocks: arrayMove(prevUnit.blocks, oldIndex, newIndex) };
            });
        }
    };
    
    const activeBlock = activeId ? unit.blocks.find(b => b.id === activeId) : null;

    return (
        <div className="p-4 md:p-8 h-full overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold">تحرير الوحدة</h2>
            </div>
            
            <div className="max-w-3xl mx-auto">
                <div className="space-y-2 mb-8">
                    <Input 
                        key={unit.id} // Re-mount on unit change
                        name="title" 
                        defaultValue={unit.title} 
                        onChange={handleTitleChange} 
                        className="text-3xl font-bold border-none shadow-none focus-visible:ring-0 p-0 h-auto bg-transparent"
                        placeholder='عنوان الوحدة...'
                    />
                </div>

                <DndContext 
                    sensors={sensors} 
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext items={unit.blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-2">
                        {unit.blocks.map((block, index) => (
                            <div key={block.id} className="group/container relative py-2">
                                <SortableBlockItem 
                                    block={block}
                                    onBlockChange={handleBlockChange}
                                    onDelete={deleteBlock}
                                />
                                <Popover>
                                    <PopoverTrigger asChild>
                                         <Button variant="ghost" size="icon" className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-background border shadow-sm opacity-0 group-hover/container:opacity-100 transition-opacity">
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-1">
                                        <BlockSelector onSelect={(type) => addBlock(index, type)} />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        ))}
                        </div>
                    </SortableContext>
                    <DragOverlay>
                        {activeBlock && (
                             <div className="group relative shadow-lg bg-background p-2 rounded-lg">
                                <ContentBlockEditor block={activeBlock} onChange={() => {}} onDelete={() => {}} />
                            </div>
                        )}
                    </DragOverlay>
                </DndContext>
            </div>
        </div>
    );
}

export { UnitEditor };
