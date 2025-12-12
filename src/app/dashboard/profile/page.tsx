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
  const { employees, updateEmployee } = useStore(state => ({ 
    employees: state.employees, 
    updateEmployee: state.updateEmployee 
  }));

  // Mocking the current user. In a real app, this would come from an auth context.
  // We'll use the employee with ID 2 (Maria Lopez) as the current user.
  const [currentUser, setCurrentUser] = React.useState<Employee | undefined>(undefined);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    const userFromStore = employees.find(e => e.id === 2);
    setCurrentUser(userFromStore);
  }, [employees]);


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

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Mi Perfil</h1>
        <p className="text-muted-foreground">Actualiza tu información personal y consulta tus saldos.</p>
      </div>

      <LeaveBalance userId={currentUser.id} />

      <Card>
        <CardHeader>
          <CardTitle>Editar mis Datos</CardTitle>
          <CardDescription>Asegúrate de que tu información esté siempre al día.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-2xl">
             <EmployeeForm
                employee={currentUser}
                onFormSubmit={onFormSubmit}
                setFormOpen={() => {}} // We don't need to control a dialog here
             />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
