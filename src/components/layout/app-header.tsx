'use client';

import { Search, Bell, PanelRight, LogOut, PanelLeft } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import AppSidebar from './app-sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { signOut } from '@/app/auth/actions';
import { useAuth } from '@/hooks/use-auth';
import { useSidebar } from '../ui/sidebar';

export default function AppHeader() {
    const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar-1');
    const { user } = useAuth();
    const { toggleSidebar } = useSidebar();
    const userName = user?.name || 'Admin User';
    const userFallback = userName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-transparent px-4 sm:px-6">
      <Button variant="ghost" size="icon" className="md:hidden" asChild>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="outline" className="sm:hidden">
              <PanelRight className="h-5 w-5" />
              <span className="sr-only">فتح/إغلاق القائمة</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="sm:max-w-xs p-0">
            <AppSidebar />
          </SheetContent>
        </Sheet>
      </Button>

       <Button variant="ghost" size="icon" className="hidden md:flex" onClick={toggleSidebar}>
          <PanelLeft className="h-5 w-5" />
          <span className="sr-only">فتح/إغلاق القائمة</span>
      </Button>

      <div className="flex items-center gap-4 ml-auto">
        <Button variant="ghost" size="icon" className="rounded-full">
          <Bell className="h-5 w-5" />
          <span className="sr-only">عرض الإشعارات</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 rounded-full p-1 pr-2">
              <div className='text-right'>
                <p className='text-sm font-medium'>{userName}</p>
              </div>
              <Avatar className='h-8 w-8'>
                <AvatarImage src={userAvatar?.imageUrl} alt="User Avatar" data-ai-hint={userAvatar?.imageHint} />
                <AvatarFallback>{userFallback}</AvatarFallback>
              </Avatar>
              <span className="sr-only">تبديل قائمة المستخدم</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>حسابي</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>الإعدادات</DropdownMenuItem>
            <DropdownMenuItem>الدعم</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => signOut()}>
              <LogOut className="ml-2 h-4 w-4" />
              تسجيل الخروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
