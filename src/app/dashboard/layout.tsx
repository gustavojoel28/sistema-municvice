'use client';

import * as React from 'react';
import { LayoutDashboard as InnerDashboardLayout } from "@/components/app/layout-dashboard";
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/hooks/use-auth-provider';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return <InnerDashboardLayout>{children}</InnerDashboardLayout>;
}
