'use client';

import Link from 'next/link';
import {
  Home,
  BookOpen,
  Users,
  Briefcase,
  BarChart3,
  Settings,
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
  { href: '/requests', icon: Briefcase, label: 'الطلبات' },
  { href: '/learners', icon: Users, label: 'المتعلمون' },
  { href: '/courses', icon: BookOpen, label: 'الدورات' },
  { href: '/reports', icon: BarChart3, label: 'التقارير' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar side="right" collapsible="icon" className="border-l bg-card">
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
                className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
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
             <SidebarMenuButton asChild tooltip="الإعدادات" isActive={pathname.startsWith('/settings')}
              className="data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
             >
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
