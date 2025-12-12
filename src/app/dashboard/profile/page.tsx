
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmployeeForm } from '@/components/app/employees/employee-form';
import type { Employee } from '@/lib/types';
import { useAuthContext } from '@/hooks/use-auth-provider';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { LeaveBalance } from '@/components/app/leave/leave-balance';

export default function ProfilePage() {
  const { user } = useAuthContext();
  const firestore = useFirestore();

  const employeeRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'employees', user.uid);
  }, [firestore, user?.uid]);

  const { data: employeeProfile, isLoading } = useDoc<Employee>(employeeRef);

  if (isLoading) {
    return <div className="flex h-full w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>;
  }
  
  if (!employeeProfile) {
    return <div>No se encontró el perfil del empleado. Es posible que aún no se haya creado en la base de datos de empleados.</div>
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">Mi Perfil</h1>
        <p className="text-muted-foreground">Actualiza tu información personal y consulta tus saldos.</p>
      </div>
      
      <LeaveBalance userId={employeeProfile.id} />

      <Card>
        <CardHeader>
          <CardTitle>Editar mis Datos</CardTitle>
          <CardDescription>Asegúrate de que tu información esté siempre al día.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-2xl">
             <EmployeeForm
                employee={employeeProfile}
                setFormOpen={() => {}} // We don't need to control a dialog here
             />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
