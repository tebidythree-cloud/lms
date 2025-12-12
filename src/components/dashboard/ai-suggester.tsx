'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { getLearningPathSuggestion, SuggestionState } from '@/app/actions';
import { employeeRoles } from '@/lib/mock-data';
import { Lightbulb, Loader2, Book, Briefcase, Sparkles } from 'lucide-react';
import type { LearningPath, ExternalCourse } from '@/lib/types';
import Link from 'next/link';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          جاري الإنشاء...
        </>
      ) : (
        <>
           <Sparkles className="ml-2 h-4 w-4" />
           أنشئ اقتراحات
        </>
      )}
    </Button>
  );
}

export function AiSuggester() {
  const form = useForm<{ employeeRole: string }>();
  const initialState: SuggestionState = { message: null, errors: {}, suggestions: null };
  const [state, dispatch] = useActionState(getLearningPathSuggestion, initialState);

  return (
    <Card className="rounded-2xl border shadow-sm">
      <Form {...form}>
        <form action={dispatch}>
          <CardHeader>
            <div className="flex items-start gap-4">
               <div className="p-2 bg-primary/10 rounded-full">
                  <Lightbulb className="h-6 w-6 text-primary" />
               </div>
               <div>
                  <CardTitle>مستشارك التدريبي الذكي</CardTitle>
                  <CardDescription>احصل على توصيات مخصصة لمسارات تدريبية ودورات خارجية بناءً على دورك الوظيفي.</CardDescription>
               </div>
            </div>
          </CardHeader>
          <CardContent>
              <FormField
                control={form.control}
                name="employeeRole"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اختر دورك الوظيفي</FormLabel>
                    <Select name="employeeRole" required>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="حدد دورًا وظيفيًا" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {employeeRoles.map((role) => (
                          <SelectItem key={role} value={role}>{role}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage>{state.errors?.employeeRole}</FormMessage>
                  </FormItem>
                )}
              />
          </CardContent>
          <CardFooter>
              <SubmitButton />
          </CardFooter>
        </form>
      </Form>
      
      {useFormStatus().pending && (
         <div className="p-6 pt-0 space-y-4">
            <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-1/4 animate-pulse"></div>
                <div className="h-8 bg-muted rounded w-full animate-pulse"></div>
            </div>
             <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-1/4 animate-pulse"></div>
                <div className="h-8 bg-muted rounded w-full animate-pulse"></div>
            </div>
         </div>
      )}

      {state.suggestions && (
        <CardContent className="space-y-6 pt-0">
          <div>
            <h3 className="flex items-center text-md font-semibold mb-2">
              <Book className="ml-2 h-5 w-5 text-primary" />
              مسارات تدريبية مقترحة
            </h3>
            <div className="space-y-2">
              {(state.suggestions.learningPaths as LearningPath[]).map((path) => (
                <Link href="#" key={path.id} className="block p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <p className="font-semibold">{path.name}</p>
                  <p className="text-sm text-muted-foreground">{path.description}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="flex items-center text-md font-semibold mb-2">
              <Briefcase className="ml-2 h-5 w-5 text-accent" />
              دورات خارجية مقترحة
            </h3>
            <div className="space-y-2">
              {(state.suggestions.externalCourses as ExternalCourse[]).map((course) => (
                <Link href={course.url} key={course.id} target="_blank" className="block p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <p className="font-semibold">{course.title}</p>
                  <p className="text-sm text-muted-foreground">المزود: {course.provider}</p>
                </Link>
              ))}
            </div>
          </div>
        </CardContent>
      )}
      
       {state.message && !state.suggestions && (
            <CardFooter>
                <p className="text-sm text-destructive">{state.message}</p>
            </CardFooter>
        )}
    </Card>
  );
}
