'use client';

import * as React from 'react';
import { useStore } from '@/store/app-store';
import { DashboardLayout as InnerDashboardLayout } from "@/components/app/dashboard-layout";
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const currentUser = useStore(state => state.currentUser);
  const router = useRouter();

  React.useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return <div>Cargando...</div>;
  }
  
  return <InnerDashboardLayout>{children}</InnerDashboardLayout>;
}
