import AppHeader from '@/components/layout/app-header';
import AppSidebar from '@/components/layout/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/40 dark:bg-background">
        <AppSidebar />
        <div className="flex flex-col sm:gap-4 sm:py-4 w-full group-data-[sidebar-collapsed=false]/sidebar-wrapper:sm:pr-[16rem] group-data-[sidebar-collapsed=true]/sidebar-wrapper:sm:pr-[4.5rem] transition-all duration-300 ease-in-out">
            <AppHeader />
            <main className="flex-1 p-4 sm:px-6 sm:py-0">
                {children}
            </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
