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
import { PlaceHolderImages } from '@/lib/placeholder-images';

const menuItems = [
  { href: '/dashboard', icon: Home, label: 'لوحة التحكم' },
  { href: '/courses', icon: BookOpen, label: 'الدورات' },
  { href: '/learners', icon: Users, label: 'المتعلمون' },
  { href: '/requests', icon: Briefcase, label: 'الطلبات' },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar-1');

  return (
    <Sidebar side="right" collapsible="icon" className="border-l bg-white group/sidebar-wrapper:bg-transparent">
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
                className="data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700"
              >
                <Link href={item.href}>
                  <item.icon />
                  <span className="text-base">{item.label}</span>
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
                  <span className="text-base">الإعدادات</span>
                </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
