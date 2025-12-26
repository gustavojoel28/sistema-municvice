'use client';

import * as React from 'react';

import { BarraLateral } from '@/components/app/barra-lateral';
import { CabeceraDashboard } from '@/components/app/cabecera-dashboard';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export function LayoutDashboard({ children }: { children: React.ReactNode }) {
  // In a real app, you would use an AuthProvider to get user data
  // and protect routes. For this demo, we'll assume the user is logged in.

  return (
    <SidebarProvider>
      <BarraLateral />
      <SidebarInset>
        <CabeceraDashboard />
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
