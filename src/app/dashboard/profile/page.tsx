'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmployeeForm } from '@/components/app/employees/employee-form';
import type { Employee } from '@/lib/types';
import { useStore } from '@/store/app-store';
import { toast } from '@/hooks/use-toast';
import { LeaveBalance } from '@/components/app/leave/leave-balance';

export default function ProfilePage() {
  const router = useRouter();
  const { employees, currentUser, updateEmployee } = useStore(state => ({ 
    employees: state.employees, 
    currentUser: state.currentUser,
    updateEmployee: state.updateEmployee 
  }));

  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);


  const handleUpdateProfile = (updatedProfile: Employee) => {
    updateEmployee(updatedProfile);
    toast({
      title: '✅ Perfil Actualizado',
      description: 'Tus datos han sido actualizados correctamente.',
    });
    // Optional: redirect after saving
    // router.push('/dashboard');
  };

  const onFormSubmit = (data: Omit<Employee, 'id'> | Employee) => {
    handleUpdateProfile(data as Employee);
  };
  
  if (!isClient || !currentUser) {
    return <div>Cargando perfil...</div>
  }
  
  const employeeProfile = employees.find(e => e.id === currentUser.id);
  
  if (!employeeProfile) {
    return <div>No se encontró el perfil del empleado.</div>
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Mi Perfil</h1>
        <p className="text-muted-foreground">Actualiza tu información personal y consulta tus saldos.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar mis Datos</CardTitle>
          <CardDescription>Asegúrate de que tu información esté siempre al día.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-2xl">
             <EmployeeForm
                employee={employeeProfile}
                onFormSubmit={onFormSubmit}
                setFormOpen={() => {}} // We don't need to control a dialog here
             />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
