'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { signInWithRole } from '@/app/auth/actions';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
       <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <Card className="w-full max-w-md rounded-2xl border-slate-200 p-4 sm:p-8">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">تسجيل الدخول</CardTitle>
          <CardDescription>
            اختر دورًا للدخول إلى لوحة التحكم الخاصة بك.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button
            className="w-full bg-blue-600 hover:bg-blue-700"
            onClick={async () => await signInWithRole('admin')}
          >
            الدخول كمسؤول تدريب
          </Button>
          <Button
            className="w-full"
            variant="secondary"
            onClick={async () => await signInWithRole('trainee')}
          >
            الدخول كمتدرب
          </Button>
        </CardContent>
        <CardFooter className='flex-col gap-2'>
           <Button
            className="w-full"
            variant="outline"
            onClick={async () => await signInWithRole('partner')}
          >
            الدخول كشريك (مركز تدريب)
          </Button>
           <p className="text-xs text-muted-foreground">
            هذه واجهة تسجيل دخول تجريبية للتحقق من صلاحيات الأدوار.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
