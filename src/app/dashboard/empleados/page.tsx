'use client';

import * as React from 'react';
import { PlusCircle, UploadCloud, Users } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, doc, getDoc, setDoc, writeBatch } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Employee } from '@/lib/types';
import { getColumnasEmpleados } from '@/components/app/empleados/columnas';
import { FormularioEmpleado } from '@/components/app/empleados/formulario-empleado';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ReusableDataTable } from '@/components/app/reusable-data-table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { employees as initialEmployees } from '@/lib/data';
import { predefinedUsersForSeeding } from '@/lib/data';


export default function PaginaEmpleados() {
  const firestore = useFirestore();
  const auth = useAuth();

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employees, isLoading } = useCollection<Employee>(employeesQuery);

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false);
  const [isSeeding, setIsSeeding] = React.useState(false);
  
  const handleDeleteEmployee = () => {
    if (selectedEmployee) {
      const docRef = doc(firestore, 'employees', selectedEmployee.id);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: '✅ Empleado Eliminado',
        description: `El registro de ${selectedEmployee.nombres} ${selectedEmployee.apellidos} ha sido eliminado.`,
      });
    }
    setIsDeleteAlertOpen(false);
    setSelectedEmployee(null);
  };

  const handleSeedData = async () => {
    if (!firestore || !auth) return;
    setIsSeeding(true);

    try {
        const batch = writeBatch(firestore);
        
        // This will hold the final UIDs for each predefined user
        const finalUserUIDs: { [dni: string]: string } = {};

        // Step 1: Create Auth users if they don't exist and get their real UIDs
        for (const userInfo of Object.values(predefinedUsersForSeeding)) {
            let userCredential;
            try {
                // This will create the user if they don't exist
                userCredential = await createUserWithEmailAndPassword(auth, userInfo.email, 'password');
                finalUserUIDs[userInfo.dni] = userCredential.user.uid;

                // Also create their /users profile doc
                 const userDocRef = doc(firestore, 'users', userCredential.user.uid);
                 batch.set(userDocRef, {
                    uid: userCredential.user.uid,
                    email: userInfo.email,
                    displayName: userInfo.name,
                    role: userInfo.role,
                    avatarUrl: ''
                });

            } catch (error: any) {
                if (error.code === 'auth/email-already-in-use') {
                    // User already exists in Auth, we need to find their UID to link them.
                    // This is complex client-side, so for this seeding, we'll rely on the predefined UIDs as a fallback.
                    // A more robust solution would use a Firebase Function to get user by email.
                    finalUserUIDs[userInfo.dni] = userInfo.uid; // Fallback to predefined UID
                    
                    // Check if user profile doc exists, if not, create it
                    const userDocRef = doc(firestore, 'users', userInfo.uid);
                    const userDocSnap = await getDoc(userDocRef);
                     if (!userDocSnap.exists()) {
                         batch.set(userDocRef, {
                            uid: userInfo.uid,
                            email: userInfo.email,
                            displayName: userInfo.name,
                            role: userInfo.role,
                            avatarUrl: ''
                        });
                    }
                } else {
                    console.error(`Failed to create auth user for ${userInfo.email}:`, error);
                    continue; // Skip this user if auth creation fails for other reasons
                }
            }
        }
        
        // Step 2: Create employee documents using the correct UIDs
        const employeesCollection = collection(firestore, 'employees');
        initialEmployees.forEach((employeeTemplate) => {
            let finalId: string;
            
            // Check if this employee corresponds to one of our predefined users
            const predefinedUserUID = finalUserUIDs[employeeTemplate.dni];
            
            if (predefinedUserUID) {
              finalId = predefinedUserUID;
            } else {
              // For other employees, just generate a random ID as before
              finalId = doc(employeesCollection).id;
            }

            const docRef = doc(employeesCollection, finalId);
            
            const finalData: Employee = {
                id: finalId, // Crucially, this ID now matches the Auth UID
                dni: employeeTemplate.dni,
                nombres: employeeTemplate.nombres,
                apellidos: employeeTemplate.apellidos,
                cargo: employeeTemplate.cargo,
                area: employeeTemplate.area,
                fechaIngreso: employeeTemplate.fechaIngreso,
                salario: employeeTemplate.salario,
                diasVacaciones: employeeTemplate.diasVacaciones,
                estado: employeeTemplate.estado,
                avatarUrl: employeeTemplate.avatarUrl
            };
            batch.set(docRef, finalData);
        });

        await batch.commit();

        toast({
            title: '✅ Datos Cargados',
            description: 'Los empleados, perfiles y cuentas de autenticación de ejemplo han sido cargados.',
        });
    } catch (error) {
        console.error('Error seeding data:', error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No se pudieron cargar los datos de ejemplo.',
        });
    } finally {
        setIsSeeding(false);
    }
  };
  
  const openEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsFormOpen(true);
  };
  
  const openDeleteAlert = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteAlertOpen(true);
  };

  const onFormClose = (isOpen: boolean) => {
    if (!isOpen) {
      setSelectedEmployee(null);
    }
    setIsFormOpen(isOpen);
  }

  const columns = React.useMemo(() => getColumnasEmpleados(openEditDialog, openDeleteAlert), []);

  const sortedEmployees = React.useMemo(() => {
    if (!employees) return [];
    return [...employees].sort((a, b) => new Date(b.fechaIngreso).getTime() - new Date(a.fechaIngreso).getTime())
  }, [employees]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight">Gestión de Personal</h1>
          <p className="text-muted-foreground">Administre los legajos y datos de los empleados.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={onFormClose}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedEmployee(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nuevo Empleado
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="font-headline">
                {selectedEmployee ? 'Editar Datos del Empleado' : 'Registrar Nuevo Empleado'}
              </DialogTitle>
            </DialogHeader>
              <FormularioEmpleado 
                key={selectedEmployee?.id || 'new'}
                setFormOpen={setIsFormOpen} 
                employee={selectedEmployee || undefined}
              />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Empleados</CardTitle>
          <CardDescription>Busque y administre los empleados de la municipalidad.</CardDescription>
        </CardHeader>
        <CardContent>
          {!isLoading && employees && employees.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
              <div className="rounded-full border border-dashed p-4">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="font-headline text-xl font-semibold tracking-tight">
                No hay empleados en la base de datos
              </h3>
              <p className="max-w-sm text-muted-foreground">
                Parece que esta es la primera vez que ejecuta la aplicación con Firestore. Puede cargar un conjunto de datos de ejemplo para comenzar.
              </p>
              <Button onClick={handleSeedData} disabled={isSeeding}>
                {isSeeding ? (
                  <><UploadCloud className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                ) : (
                  <><UploadCloud className="mr-2 h-4 w-4" />Cargar Empleados de Ejemplo</>
                )}
              </Button>
            </div>
           )}
           {(!employees || employees.length > 0) && (
              <ReusableDataTable 
                columns={columns} 
                data={sortedEmployees}
                isLoading={isLoading}
                filterColumnId="nombres"
                filterPlaceholder="Filtrar por nombre o DNI..."
              />
           )}
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Está seguro de que desea eliminar a este empleado?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el registro de 
              <span className="font-bold"> {selectedEmployee?.nombres} {selectedEmployee?.apellidos}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedEmployee(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEmployee} className="bg-destructive hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
