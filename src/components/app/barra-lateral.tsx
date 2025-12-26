'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Calculator, CalendarCheck, Clock, LayoutDashboard, User, Users } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { useAuthContext } from '@/hooks/use-auth-provider';
import { Skeleton } from '../ui/skeleton';

const allLinks = [
  { href: '/dashboard', label: 'Panel de Control', icon: LayoutDashboard, roles: ['Admin', 'Coordinador RRHH', 'Jefe de Area', 'Empleado'] },
  { href: '/dashboard/empleados', label: 'Empleados', icon: Users, roles: ['Admin', 'Coordinador RRHH', 'Jefe de Area'] },
  { href: '/dashboard/asistencia', label: 'Asistencia', icon: Clock, roles: ['Admin', 'Coordinador RRHH', 'Jefe de Area'] },
  { href: '/dashboard/planillas', label: 'Planilla', icon: Calculator, roles: ['Admin', 'Coordinador RRHH'] },
  { href: '/dashboard/licencias', label: 'Licencias', icon: CalendarCheck, roles: ['Admin', 'Coordinador RRHH', 'Jefe de Area', 'Empleado'] },
];

export function BarraLateral() {
  const pathname = usePathname();
  const { user, isLoading } = useAuthContext();

  const links = React.useMemo(() => {
    if (!user) return [];
    return allLinks.filter(link => link.roles.includes(user.role));
  }, [user]);

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
           <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
             <Image src="/logo.png" width={24} height={24} alt="Logo MuniVice" />
           </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <h2 className="font-headline text-lg font-bold text-sidebar-primary-foreground">MuniVice</h2>
            <p className="text-xs text-sidebar-foreground">Portal RRHH</p>
          </div>
        </div>
      </SidebarHeader>
      <Separator className="bg-sidebar-border" />
      <SidebarMenu className="flex-1 p-2">
        {isLoading && (
          <div className="space-y-2 p-2">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
          </div>
        )}
        {!isLoading && links.map((link) => (
          <SidebarMenuItem key={link.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith(link.href) && (link.href !== '/dashboard' || pathname === '/dashboard')}
              tooltip={link.label}
              className={cn(pathname.startsWith(link.href) && (link.href !== '/dashboard' || pathname === '/dashboard') && "font-bold")}
            >
              <Link href={link.href}>
                <link.icon className="h-5 w-5" />
                <span>{link.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter>
        <div className="p-2 text-center text-xs text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
          <p>&copy; {new Date().getFullYear()} Municipalidad de Vice</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
