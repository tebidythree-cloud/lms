'use client';
import React, { useState, useMemo } from 'react';
import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cva, type VariantProps } from 'class-variance-authority';

const multiSelectVariants = cva(
    'm-0 flex w-full p-1 transition-all ease-in-out',
    {
      variants: {
        variant: {
          default:
            'h-10 rounded-md border border-input bg-background text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
          secondary:
            'h-auto min-h-10 rounded-md border-0 bg-secondary text-secondary-foreground hover:bg-secondary/80 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        },
      },
      defaultVariants: {
        variant: 'default',
      },
    }
  );

export interface MultiSelectProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof multiSelectVariants> {
  options: {
    label: string;
    value: string;
    icon?: React.ComponentType<{ className: string }>;
  }[];
  onValueChange: (value: string[]) => void;
  defaultValue: string[];
  placeholder?: string;
  loading?: boolean;
  maxCount?: number;
}

export const MultiSelect = React.forwardRef<
  HTMLButtonElement,
  MultiSelectProps
>(
  (
    {
      options,
      onValueChange,
      variant,
      defaultValue,
      placeholder = 'Select options',
      loading,
      maxCount,
      className,
      ...props
    },
    ref
  ) => {
    const [selectedValues, setSelectedValues] = useState<string[]>(defaultValue || []);
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const selectedLabels = useMemo(() => {
        return selectedValues.map((value) => {
          const option = options.find((opt) => opt.value === value);
          return option ? option.label : value;
        });
      }, [selectedValues, options]);
      
    const handleSelect = (value: string) => {
        let newSelectedValues: string[];
        if (selectedValues.includes(value)) {
            newSelectedValues = selectedValues.filter((v) => v !== value);
        } else if(maxCount && selectedValues.length >= maxCount) {
            newSelectedValues = [...selectedValues.slice(1), value];
        }else {
            newSelectedValues = [...selectedValues, value];
        }
        setSelectedValues(newSelectedValues);
        onValueChange(newSelectedValues);
    };

    const handleClear = (valueToClear: string) => {
        const newSelectedValues = selectedValues.filter(
          (value) => value !== valueToClear
        );
        setSelectedValues(newSelectedValues);
        onValueChange(newSelectedValues);
    };
    
    return (
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
           <button
            ref={ref}
            {...props}
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            role="combobox"
            aria-expanded={isPopoverOpen}
            className={cn(multiSelectVariants({ variant, className }))}
          >
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50 mr-auto" />
            <div className="flex w-full flex-wrap items-center gap-1.5 justify-end">
            {selectedLabels.length > 0 ? (
                selectedLabels.map((label, index) => {
                const value = selectedValues[index];
                return (
                    <Badge
                    key={value}
                    variant="outline"
                    className="flex items-center gap-1.5"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleClear(value);
                    }}
                    >
                    <X className="h-3 w-3" />
                    {label}
                    </Badge>
                );
                })
            ) : (
                <span className="text-muted-foreground">{placeholder}</span>
            )}
            </div>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command dir="rtl">
            <CommandInput placeholder="بحث..." />
            <CommandList>
              <CommandEmpty>لم يتم العثور على نتائج.</CommandEmpty>
              <CommandGroup>
                {loading && (
                  <div className='flex items-center justify-center p-2'>
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                )}
                {!loading && options.map((option) => (
                  <CommandItem
                    key={option.value}
                    onSelect={() => handleSelect(option.value)}
                    className="flex justify-end"
                  >
                    {option.label}
                     {option.icon && (
                      <option.icon className="ml-2 h-4 w-4 text-muted-foreground" />
                    )}
                    <Check
                      className={cn(
                        'ml-2 h-4 w-4',
                        selectedValues.includes(option.value)
                          ? 'opacity-100'
                          : 'opacity-0'
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  }
);

MultiSelect.displayName = 'MultiSelect';
