'use client';

import Link from 'next/link';
import {
  BookOpen,
  Briefcase,
  Home,
  Settings,
  Users,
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

const menuItems = [
  { href: '/dashboard', icon: Home, label: 'لوحة التحكم' },
  { href: '/courses', icon: BookOpen, label: 'الدورات' },
  { href: '/learners', icon: Users, label: 'المتعلمون' },
  { href: '/requests', icon: Briefcase, label: 'الطلبات' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar side="right" collapsible="icon" className="border-l bg-card group-data-[sidebar-collapsed=true]/sidebar-wrapper:bg-transparent">
      <SidebarHeader className="border-b h-16">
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
                className="data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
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
                <Link href="#">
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
