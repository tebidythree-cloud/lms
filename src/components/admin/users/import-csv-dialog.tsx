
'use client';

import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Download, UploadCloud, AlertCircle, FileText, X, Loader2 } from 'lucide-react';
import type { UserRole } from '@/lib/types';

const CSV_TEMPLATE_URL = '/csv-template.csv';
const CSV_TEMPLATE_FILENAME = 'user_import_template.csv';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type CsvUser = {
  'Full Name': string;
  Email: string;
  Department: string;
  Role: UserRole;
  'Job Title': string;
  'Employee ID': string;
};

type ParsedRow = {
  data: CsvUser;
  isValid: boolean;
  isNewDepartment: boolean;
  error?: string;
};

type ImportCsvDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (users: CsvUser[]) => Promise<void>;
  existingDepartments: string[];
};

export function ImportCsvDialog({
  open,
  onOpenChange,
  onImport,
  existingDepartments,
}: ImportCsvDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const resetState = useCallback(() => {
    setFile(null);
    setParsedData([]);
    setFileName('');
    setIsProcessing(false);
    setIsImporting(false);
  }, []);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      resetState();
    }
    onOpenChange(isOpen);
  };

  const validateRow = (row: any): Omit<ParsedRow, 'data'> => {
    const email = row.Email?.trim();
    if (!email || !emailRegex.test(email)) {
      return { isValid: false, isNewDepartment: false, error: 'البريد الإلكتروني غير صالح أو مفقود' };
    }
    if (!row['Full Name']?.trim()) {
      return { isValid: false, isNewDepartment: false, error: 'الاسم الكامل مفقود' };
    }
    if (!row['Job Title']?.trim()) {
      return { isValid: false, isNewDepartment: false, error: 'المسمى الوظيفي مفقود' };
    }
    if (!row.Department?.trim()) {
      return { isValid: false, isNewDepartment: false, error: 'القسم مفقود' };
    }
    
    const isNew = !existingDepartments.includes(row.Department.trim());
    return { isValid: true, isNewDepartment: isNew };
  };

  const handleFileParse = (fileToParse: File) => {
    setIsProcessing(true);
    setFileName(fileToParse.name);
    Papa.parse(fileToParse, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validatedData = results.data.map((row: any) => {
          const validation = validateRow(row);
          if (!row.Role) row.Role = 'learner';
          return { data: row as CsvUser, ...validation };
        });
        setParsedData(validatedData);
        setIsProcessing(false);
      },
      error: (error) => {
        console.error('CSV Parse Error:', error);
        setIsProcessing(false);
      },
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
      handleFileParse(event.target.files[0]);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      setFile(event.dataTransfer.files[0]);
      handleFileParse(event.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleImportClick = async () => {
    const validUsers = parsedData.filter(row => row.isValid).map(row => row.data);
    if (validUsers.length > 0) {
        setIsImporting(true);
        await onImport(validUsers);
        setIsImporting(false);
        handleOpenChange(false);
    }
  };

  const validRowCount = parsedData.filter(row => row.isValid).length;
  const invalidRowCount = parsedData.length - validRowCount;
  const newDepartmentCount = parsedData.filter(row => row.isValid && row.isNewDepartment).length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir="rtl" className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader className="text-right">
          <DialogTitle>استيراد المتعلمين دفعة واحدة</DialogTitle>
          <DialogDescription>
            قم برفع ملف CSV لإضافة أو تحديث بيانات المتعلمين.
          </DialogDescription>
        </DialogHeader>

        {!file ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-6">
                 <div 
                    className="w-full border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => document.getElementById('csv-input')?.click()}
                >
                    <UploadCloud className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="font-semibold text-foreground">اسحب وأفلت ملف CSV هنا</p>
                    <p className="text-muted-foreground text-sm">أو انقر للاختيار من جهازك</p>
                    <input
                        id="csv-input"
                        type="file"
                        accept=".csv"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </div>
                 <Button variant="link" asChild>
                    <a href={CSV_TEMPLATE_URL} download={CSV_TEMPLATE_FILENAME}>
                        <Download className="ml-2 h-4 w-4" />
                        تحميل نموذج CSV
                    </a>
                </Button>
            </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center p-3 mb-4 bg-muted rounded-lg">
                <FileText className="h-5 w-5 text-primary ml-3" />
                <span className="flex-1 font-medium truncate">{fileName}</span>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={resetState}>
                    <X className="h-4 w-4" />
                </Button>
            </div>

            {isProcessing ? (
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="mr-3">جاري معالجة الملف...</p>
                </div>
            ) : (
                <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <Alert variant={invalidRowCount > 0 ? "destructive" : "default"} className="bg-green-50 border-green-200 text-green-800">
                        <AlertTitle className="font-bold">سجلات صالحة</AlertTitle>
                        <AlertDescription>{validRowCount} سجل جاهز للاستيراد.</AlertDescription>
                    </Alert>
                    <Alert variant={invalidRowCount > 0 ? "destructive" : "default"}>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>سجلات غير صالحة</AlertTitle>
                        <AlertDescription>{invalidRowCount} سجل يحتوي على أخطاء.</AlertDescription>
                    </Alert>
                     <Alert className="bg-amber-50 border-amber-200 text-amber-800">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>أقسام جديدة</AlertTitle>
                        <AlertDescription>سيتم إنشاء {newDepartmentCount} قسم جديد.</AlertDescription>
                    </Alert>
                </div>
                
                <ScrollArea className="flex-1 border rounded-md">
                    <Table>
                    <TableHeader className="sticky top-0 bg-muted">
                        <TableRow>
                            <TableHead className="text-right">الاسم الكامل</TableHead>
                            <TableHead className="text-right">البريد الإلكتروني</TableHead>
                            <TableHead className="text-right">القسم</TableHead>
                            <TableHead className="text-right">الدور</TableHead>
                            <TableHead className="text-right">الملاحظات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {parsedData.map((row, index) => (
                        <TableRow key={index} className={!row.isValid ? 'bg-red-50' : ''}>
                            <TableCell>{row.data['Full Name']}</TableCell>
                            <TableCell>{row.data.Email}</TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <span>{row.data.Department}</span>
                                    {row.isNewDepartment && row.isValid && <Badge variant="outline" className="border-amber-400 text-amber-600">جديد</Badge>}
                                </div>
                            </TableCell>
                            <TableCell>{row.data.Role}</TableCell>
                            <TableCell>
                                {!row.isValid && <span className="text-destructive text-xs">{row.error}</span>}
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </ScrollArea>
                </>
            )}
          </div>
        )}

        <DialogFooter className="!justify-between items-center pt-4">
             <span className="text-sm text-muted-foreground">
                {parsedData.length > 0 ? `تمت معاينة ${parsedData.length} سجل.` : 'الرجاء رفع ملف للبدء.'}
            </span>
          <div>
            <Button variant="ghost" onClick={() => handleOpenChange(false)} className="ml-2">
              إلغاء
            </Button>
            <Button onClick={handleImportClick} disabled={validRowCount === 0 || isProcessing || isImporting}>
              {isImporting ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  جاري الاستيراد...
                </>
              ) : (
                `استيراد ${validRowCount} متعلم`
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
