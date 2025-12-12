'use client';

import * as React from 'react';
import { PlusCircle } from 'lucide-react';
import { useStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { LeaveTabs } from '@/components/app/leave/leave-tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LeaveForm } from '@/components/app/leave/leave-form';
import type { LeaveRequest } from '@/lib/types';


export default function LeavePage() {
  const leaveRequests = useStore(state => state.leaveRequests);
  const setLeaveRequests = useStore(state => state.setLeaveRequests);
  const addLeaveRequest = useStore(state => state.addLeaveRequest);

  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const handleAddRequest = (newRequest: Omit<LeaveRequest, 'id' | 'employeeId' | 'estado'>) => {
    addLeaveRequest({
      ...newRequest,
      employeeId: 2, // Mocking as current user (Coordinador)
      estado: 'Pendiente',
    });
  };

  // Mocked role, in a real app this would come from an auth context
  const userRole = 'Coordinador RRHH';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Licencias y Vacaciones</h1>
          <p className="text-muted-foreground">Gestione las solicitudes de vacaciones y permisos de los empleados.</p>
        </div>
        {userRole !== 'Admin' && (
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Nueva Solicitud
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-headline">Crear Solicitud de Licencia</DialogTitle>
              </DialogHeader>
              <LeaveForm onFormSubmit={handleAddRequest} setFormOpen={setIsFormOpen} />
            </DialogContent>
          </Dialog>
        )}
      </div>
      
      <LeaveTabs leaveRequests={leaveRequests} setLeaveRequests={setLeaveRequests} userRole={userRole} />
    </div>
  );
}
