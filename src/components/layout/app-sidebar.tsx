'use client';

import Link from 'next/link';
import {
  BookOpen,
  Briefcase,
  Home,
  Settings,
  Users,
  Award,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import { usePathname } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const menuItems = [
  { href: '/dashboard', icon: Home, label: 'لوحة التحكم' },
  { href: '/courses', icon: BookOpen, label: 'الدورات' },
  { href: '/marketplace', icon: Briefcase, label: 'السوق' },
  { href: '/leaderboard', icon: Award, label: 'لوحة الصدارة' },
  { href: '/team', icon: Users, label: 'فريق العمل' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar side="right" className="border-l">
      <SidebarHeader className="border-b">
        <Logo />
      </SidebarHeader>
      <SidebarContent className="flex-1">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                tooltip={item.label}
                isActive={pathname.startsWith(item.href)}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton asChild tooltip="Settings" isActive={pathname.startsWith('/settings')}>
                <Link href="/settings">
                  <Settings />
                  <span>الإعدادات</span>
                </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <SidebarMenuButton tooltip="Profile">
               <Avatar className="h-7 w-7">
                <AvatarImage src="https://picsum.photos/seed/user/100/100" alt="User Avatar" />
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <span>أحمد المحمد</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
