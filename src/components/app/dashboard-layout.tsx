'use client';

import * as React from 'react';

import { AppSidebar } from '@/components/app/app-sidebar';
import { DashboardHeader } from '@/components/app/dashboard-header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  // In a real app, you would use an AuthProvider to get user data
  // and protect routes. For this demo, we'll assume the user is logged in.

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
